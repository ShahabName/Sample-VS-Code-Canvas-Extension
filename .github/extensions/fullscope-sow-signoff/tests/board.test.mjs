import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import {
    applyReviewAction,
    BoardError,
    createBoardStore,
    createNextVersion,
    workspaceForExtension,
} from '../lib/board.mjs';
import { startBoardServer } from '../lib/server.mjs';

const samplePath = new URL('../data/sample.json', import.meta.url);
const sample = JSON.parse(await readFile(samplePath, 'utf8'));

test('binds state to the extension repository, including paths with spaces', () => {
    const workspace = path.join(os.tmpdir(), 'Sample VS Code Canvas Extension');
    const moduleUrl = pathToFileURL(path.join(workspace, '.github', 'extensions', 'fullscope-sow-signoff', 'extension.mjs'));
    assert.equal(workspaceForExtension(moduleUrl), workspace);
});

function expectCode(code) {
    return (error) => error instanceof BoardError && error.code === code;
}

test('requires a priced-review response before it can return for approval', () => {
    assert.throws(() => applyReviewAction(sample, {
        reviewId: 'pricing',
        action: 'ready_for_rereview',
    }), expectCode('invalid_input'));

    const updated = applyReviewAction(sample, {
        reviewId: 'pricing',
        action: 'ready_for_rereview',
        comment: 'Updated the estimate.',
    });
    assert.equal(updated.reviews.find((review) => review.id === 'pricing').status, 'ready_for_rereview');
});

test('preserves older-version history but resets every approval for a new SOW version', () => {
    const signedOff = applyReviewAction(sample, {
        reviewId: 'technical',
        action: 'record_demo_signoff',
    });
    const next = createNextVersion(signedOff, 'v2');
    assert.equal(next.proposal.sowVersion, 'v2');
    assert.deepEqual(next.reviews.map((review) => review.status), Array(4).fill('pending'));
    const technicalHistory = next.reviews.find((review) => review.id === 'technical').history;
    assert.deepEqual(technicalHistory.map((event) => event.sowVersion), ['v1', 'v2']);
    assert.equal(technicalHistory[0].action, 'Recorded demo sign-off');
    assert.throws(() => createNextVersion(next, 'v2'), expectCode('invalid_transition'));
});

test('rejects stale updates instead of overwriting newer board state', async (context) => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), 'sow-board-'));
    context.after(() => rm(workspace, { recursive: true, force: true }));
    const store = createBoardStore(workspace);
    const initial = await store.get();
    const saved = await store.update((board) => applyReviewAction(board, {
        reviewId: 'technical',
        action: 'record_demo_signoff',
    }), initial.proposal.updatedAt);
    assert.equal(saved.reviews.find((review) => review.id === 'technical').status, 'approved');
    await assert.rejects(
        store.update((board) => applyReviewAction(board, {
            reviewId: 'legal',
            action: 'record_demo_signoff',
        }), initial.proposal.updatedAt),
        expectCode('stale_update'),
    );
    const latest = await store.get();
    assert.equal(latest.reviews.find((review) => review.id === 'legal').status, 'pending');
});

test('does not replace a corrupt workspace state with the sample', async (context) => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), 'sow-board-corrupt-'));
    context.after(() => rm(workspace, { recursive: true, force: true }));
    const store = createBoardStore(workspace);
    await store.get();
    const statePath = path.join(workspace, '.github', 'extensions', 'fullscope-sow-signoff', 'data', 'review.json');
    await writeFile(statePath, '{invalid', 'utf8');
    await assert.rejects(store.get(), expectCode('invalid_data'));
    assert.equal(await readFile(statePath, 'utf8'), '{invalid');
});

test('serves the board locally and rejects cross-origin state changes', async (context) => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), 'sow-board-server-'));
    context.after(() => rm(workspace, { recursive: true, force: true }));
    const store = createBoardStore(workspace);
    const server = await startBoardServer({ store, log: () => {} });
    context.after(() => server.close());

    const page = await fetch(server.url);
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-security-policy'), /default-src 'none'/);
    assert.match(await page.text(), /not a real approval record/i);

    const board = await (await fetch(new URL('/api/board', server.url))).json();
    const wrongOrigin = await fetch(new URL('/api/reviews/pricing', server.url), {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            origin: 'https://other.example',
        },
        body: JSON.stringify({
            action: 'ready_for_rereview',
            comment: 'Clarified the pricing assumption.',
            expectedUpdatedAt: board.proposal.updatedAt,
        }),
    });
    assert.equal(wrongOrigin.status, 403);
    assert.equal((await store.get()).reviews.find((review) => review.id === 'pricing').status, 'changes_requested');

    const valid = await fetch(new URL('/api/reviews/pricing', server.url), {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            origin: new URL(server.url).origin,
        },
        body: JSON.stringify({
            action: 'ready_for_rereview',
            comment: 'Clarified the pricing assumption.',
            expectedUpdatedAt: board.proposal.updatedAt,
        }),
    });
    assert.equal(valid.status, 200);
    assert.equal((await valid.json()).reviews.find((review) => review.id === 'pricing').status, 'ready_for_rereview');
});
