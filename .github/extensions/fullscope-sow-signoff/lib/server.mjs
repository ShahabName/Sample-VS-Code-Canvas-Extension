import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BoardError, applyReviewAction, createNextVersion } from './board.mjs';

const UI_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'ui');
const MAX_BODY_BYTES = 16 * 1024;
const STATIC_FILES = new Map([
    ['/', ['index.html', 'text/html; charset=utf-8']],
    ['/ui/app.js', ['app.js', 'text/javascript; charset=utf-8']],
    ['/ui/styles.css', ['styles.css', 'text/css; charset=utf-8']],
]);

function sendJson(response, status, value) {
    response.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
    });
    response.end(JSON.stringify(value));
}

function statusFor(error) {
    if (error.code === 'invalid_input' || error.code === 'invalid_data' || error instanceof SyntaxError) return 400;
    if (error.code === 'invalid_transition' || error.code === 'stale_update') return 409;
    if (error.code === 'unsafe_storage_path') return 403;
    if (error.code === 'storage_busy') return 503;
    return 500;
}

async function readJsonBody(request) {
    if (!request.headers['content-type']?.toLowerCase().startsWith('application/json')) {
        throw new BoardError('invalid_input', 'Send the update as JSON.');
    }
    let text = '';
    for await (const chunk of request) {
        text += chunk;
        if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
            throw new BoardError('invalid_input', 'The update is larger than the allowed 16 KB.');
        }
    }
    try {
        return JSON.parse(text);
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new BoardError('invalid_input', 'The update is not valid JSON.');
        }
        throw error;
    }
}

function validateExpectedTime(value) {
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) {
        throw new BoardError('invalid_input', 'Refresh the board before submitting this update.');
    }
    return value;
}

export async function startBoardServer({ store, log }) {
    const server = createServer(async (request, response) => {
        const expectedHost = `127.0.0.1:${server.address()?.port}`;
        if (request.headers.host !== expectedHost) {
            sendJson(response, 403, { error: 'Use the local SOW board address.' });
            return;
        }
        if (request.method !== 'GET' && request.headers.origin !== `http://${expectedHost}`) {
            sendJson(response, 403, { error: 'This update must come from the open SOW board.' });
            return;
        }
        const topLevelNavigation = request.method === 'GET'
            && request.url?.split('?')[0] === '/'
            && request.headers['sec-fetch-site'] === 'none'
            && (!request.headers['sec-fetch-dest'] || request.headers['sec-fetch-dest'] === 'document');
        if (request.headers['sec-fetch-site']
            && request.headers['sec-fetch-site'] !== 'same-origin'
            && !topLevelNavigation) {
            sendJson(response, 403, { error: 'Cross-site requests are not accepted.' });
            return;
        }

        try {
            const url = new URL(request.url ?? '/', 'http://127.0.0.1');
            if (request.method === 'GET' && url.pathname === '/api/board') {
                sendJson(response, 200, await store.get());
                return;
            }
            const reviewMatch = request.method === 'POST' && url.pathname.match(/^\/api\/reviews\/(scope|technical|pricing|legal)$/);
            if (reviewMatch) {
                const body = await readJsonBody(request);
                if (!body || typeof body !== 'object' || Array.isArray(body)
                    || Object.keys(body).some((key) => !['action', 'comment', 'expectedUpdatedAt'].includes(key))) {
                    throw new BoardError('invalid_input', 'The review update has unsupported fields.');
                }
                const expectedUpdatedAt = validateExpectedTime(body.expectedUpdatedAt);
                const next = await store.update(
                    (current) => applyReviewAction(current, {
                        reviewId: reviewMatch[1],
                        action: body.action,
                        ...(body.comment === undefined ? {} : { comment: body.comment }),
                    }, ['request_changes', 'record_demo_signoff'].includes(body.action) ? 'Simulated reviewer' : 'PM (demo)'),
                    expectedUpdatedAt,
                );
                sendJson(response, 200, next);
                return;
            }
            if (request.method === 'POST' && url.pathname === '/api/version') {
                const body = await readJsonBody(request);
                if (!body || typeof body !== 'object' || Array.isArray(body)
                    || Object.keys(body).some((key) => !['newVersion', 'expectedUpdatedAt'].includes(key))) {
                    throw new BoardError('invalid_input', 'The version update has unsupported fields.');
                }
                const expectedUpdatedAt = validateExpectedTime(body.expectedUpdatedAt);
                const next = await store.update(
                    (current) => createNextVersion(current, body.newVersion),
                    expectedUpdatedAt,
                );
                sendJson(response, 200, next);
                return;
            }
            if (request.method === 'POST' && url.pathname === '/api/reset') {
                const body = await readJsonBody(request);
                if (!body || typeof body !== 'object' || Array.isArray(body)
                    || Object.keys(body).some((key) => key !== 'expectedUpdatedAt')) {
                    throw new BoardError('invalid_input', 'The reset request has unsupported fields.');
                }
                const expectedUpdatedAt = validateExpectedTime(body.expectedUpdatedAt);
                sendJson(response, 200, await store.reset(expectedUpdatedAt));
                return;
            }
            const staticFile = request.method === 'GET' ? STATIC_FILES.get(url.pathname) : undefined;
            if (staticFile) {
                const [fileName, contentType] = staticFile;
                const content = await readFile(path.join(UI_DIR, fileName));
                response.writeHead(200, {
                    'content-type': contentType,
                    'cache-control': 'no-store',
                    'x-content-type-options': 'nosniff',
                    'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'",
                    'referrer-policy': 'no-referrer',
                });
                response.end(content);
                return;
            }
            sendJson(response, 404, { error: 'That SOW board route does not exist.' });
        } catch (error) {
            const status = statusFor(error);
            const message = status === 500
                ? 'The SOW board could not complete this operation. Check the workspace data and extension diagnostics.'
                : error.message;
            if (status === 500) log(`SOW board request failed: ${error.message}`, 'error');
            sendJson(response, status, { error: message, code: error.code ?? 'request_failed' });
        }
    });

    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    if (!address || typeof address === 'string') {
        await new Promise((resolve) => server.close(resolve));
        throw new Error('The local SOW board server did not receive a TCP address.');
    }
    return {
        url: `http://127.0.0.1:${address.port}/`,
        close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
    };
}
