import { randomUUID } from 'node:crypto';
import { open, readFile, realpath, rename, rm, mkdir, lstat } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const FORMAT = 'fullscope-sow-signoff';
const FORMAT_VERSION = 1;
const REVIEW_IDS = ['scope', 'technical', 'pricing', 'legal'];
const STATUSES = ['pending', 'changes_requested', 'ready_for_rereview', 'approved'];
const ACTIONS = ['save_note', 'request_changes', 'ready_for_rereview', 'record_demo_signoff'];
const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));

export function workspaceForExtension(extensionUrl) {
    return path.resolve(path.dirname(fileURLToPath(extensionUrl)), '..', '..', '..');
}

export class BoardError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}

function invalid(message) {
    throw new BoardError('invalid_data', message);
}

function validateBoard(board) {
    if (!board || typeof board !== 'object' || Array.isArray(board)
        || board.format !== FORMAT || board.version !== FORMAT_VERSION
        || !board.proposal || !Array.isArray(board.reviews)) {
        invalid('The SOW board has an unsupported format or version.');
    }
    const { proposal } = board;
    if (typeof proposal.title !== 'string' || !/^v[1-9][0-9]{0,2}$/.test(proposal.sowVersion)
        || !/^\d{4}-\d{2}-\d{2}$/.test(proposal.targetDate)
        || !Number.isFinite(Date.parse(proposal.updatedAt))) {
        invalid('The SOW board proposal data is invalid.');
    }
    if (board.reviews.length !== REVIEW_IDS.length) {
        invalid('The SOW board must contain exactly four review cards.');
    }
    for (let index = 0; index < REVIEW_IDS.length; index += 1) {
        const review = board.reviews[index];
        if (!review || review.id !== REVIEW_IDS[index]
            || typeof review.title !== 'string'
            || typeof review.reviewerRole !== 'string'
            || !/^\d{4}-\d{2}-\d{2}$/.test(review.dueDate)
            || !STATUSES.includes(review.status)
            || typeof review.comment !== 'string' || review.comment.length > 1000
            || !Array.isArray(review.history) || review.history.length > 250) {
            invalid(`Review card ${REVIEW_IDS[index]} is invalid.`);
        }
        for (const event of review.history) {
            if (!event || !Number.isFinite(Date.parse(event.at))
                || typeof event.actor !== 'string' || typeof event.action !== 'string'
                || typeof event.comment !== 'string'
                || event.comment.length > 1000
                || typeof event.sowVersion !== 'string'
                || !/^v[1-9][0-9]{0,2}$/.test(event.sowVersion)) {
                invalid(`Review history for ${REVIEW_IDS[index]} is invalid.`);
            }
        }
    }
    return board;
}

function clone(value) {
    return structuredClone(value);
}

function validateComment(comment, required = false) {
    if (comment === undefined && !required) return '';
    if (typeof comment !== 'string' || comment.length > 1000 || (required && !comment.trim())) {
        throw new BoardError('invalid_input', 'Enter a comment of 1 to 1000 characters for this action.');
    }
    return comment.trim();
}

function appendHistory(review, board, actor, action, comment, at) {
    review.history.push({
        at,
        actor,
        action,
        comment,
        sowVersion: board.proposal.sowVersion,
    });
    if (review.history.length > 250) review.history.shift();
}

export function applyReviewAction(boardValue, input, actor = 'Demo participant') {
    if (!input || typeof input !== 'object' || Array.isArray(input)
        || Object.keys(input).some((key) => !['reviewId', 'action', 'comment'].includes(key))
        || !REVIEW_IDS.includes(input.reviewId) || !ACTIONS.includes(input.action)) {
        throw new BoardError('invalid_input', 'Choose a valid review card and action.');
    }
    const board = clone(validateBoard(boardValue));
    const review = board.reviews.find((item) => item.id === input.reviewId);
    const now = new Date().toISOString();
    const commentRequired = ['save_note', 'request_changes', 'ready_for_rereview'].includes(input.action);
    const comment = validateComment(input.comment, commentRequired);

    switch (input.action) {
        case 'save_note':
            review.comment = comment;
            appendHistory(review, board, actor, 'Saved review note', comment, now);
            break;
        case 'request_changes':
            if (review.status === 'approved') {
                throw new BoardError('invalid_transition', 'Create a new SOW version before reopening an approved review.');
            }
            review.status = 'changes_requested';
            review.comment = comment;
            appendHistory(review, board, actor, 'Requested changes', comment, now);
            break;
        case 'ready_for_rereview':
            if (review.status !== 'changes_requested') {
                throw new BoardError('invalid_transition', 'Only a review with requested changes can be marked ready for re-review.');
            }
            review.status = 'ready_for_rereview';
            review.comment = comment;
            appendHistory(review, board, actor, 'Marked ready for re-review', comment, now);
            break;
        case 'record_demo_signoff':
            if (!['pending', 'ready_for_rereview'].includes(review.status)) {
                throw new BoardError('invalid_transition', 'Only a pending or re-review-ready card can receive a simulated sign-off.');
            }
            review.status = 'approved';
            review.comment = comment || 'Simulated sign-off for tutorial purposes only.';
            appendHistory(review, board, 'Simulated reviewer', 'Recorded demo sign-off', review.comment, now);
            break;
    }
    board.proposal.updatedAt = now;
    validateBoard(board);
    return board;
}

export function createNextVersion(boardValue, newVersion, actor = 'PM (demo)') {
    if (typeof newVersion !== 'string' || !/^v[1-9][0-9]{0,2}$/.test(newVersion)) {
        throw new BoardError('invalid_input', 'Use a version such as v2.');
    }
    const board = clone(validateBoard(boardValue));
    const currentNumber = Number(board.proposal.sowVersion.slice(1));
    const nextNumber = Number(newVersion.slice(1));
    if (nextNumber <= currentNumber) {
        throw new BoardError('invalid_transition', `The new version must be higher than ${board.proposal.sowVersion}.`);
    }
    const now = new Date().toISOString();
    board.proposal.sowVersion = newVersion;
    board.proposal.updatedAt = now;
    for (const review of board.reviews) {
        review.status = 'pending';
        review.comment = '';
        appendHistory(
            review,
            board,
            actor,
            'Reset for new SOW version',
            `Previous decision does not carry forward to ${newVersion}.`,
            now,
        );
    }
    validateBoard(board);
    return board;
}

async function assertExpectedDirectory(workspacePath) {
    if (typeof workspacePath !== 'string' || !path.isAbsolute(workspacePath)) {
        throw new BoardError('workspace_unavailable', 'Open a workspace folder to use the SOW board.');
    }
    const workspace = await realpath(workspacePath);
    const expected = path.resolve(workspace, '.github', 'extensions', 'fullscope-sow-signoff', 'data');
    await mkdir(expected, { recursive: true });
    const actual = await realpath(expected);
    if (actual !== expected) {
        throw new BoardError('unsafe_storage_path', 'The SOW board data folder resolves outside its expected workspace location.');
    }
    return { expected, statePath: path.join(expected, 'review.json') };
}

async function readFileBoard(filePath) {
    const info = await lstat(filePath);
    if (!info.isFile() || info.isSymbolicLink() || await realpath(filePath) !== filePath) {
        throw new BoardError('unsafe_storage_path', 'The SOW board state must be a regular file in its workspace data folder.');
    }
    let parsed;
    try {
        parsed = JSON.parse(await readFile(filePath, 'utf8'));
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new BoardError('invalid_data', 'The SOW board state file is corrupt. It was left unchanged; restore a valid backup before continuing.');
        }
        throw error;
    }
    return clone(validateBoard(parsed));
}

async function withLock(lockPath, operation) {
    let handle;
    for (let attempt = 0; attempt < 40; attempt += 1) {
        try {
            handle = await open(lockPath, 'wx', 0o600);
            break;
        } catch (error) {
            if (error.code !== 'EEXIST') throw error;
            await delay(50);
        }
    }
    if (!handle) {
        throw new BoardError('storage_busy', 'Another SOW board update is still running. Refresh and retry in a moment.');
    }
    try {
        return await operation();
    } finally {
        await handle.close();
        await rm(lockPath, { force: true });
    }
}

async function atomicWrite(filePath, value) {
    const tempPath = path.join(path.dirname(filePath), `.review-${randomUUID()}.tmp`);
    let handle;
    try {
        handle = await open(tempPath, 'wx', 0o600);
        await handle.writeFile(`${JSON.stringify(value, null, 2)}\n`, 'utf8');
        await handle.sync();
        await handle.close();
        handle = null;
        await rename(tempPath, filePath);
    } catch (error) {
        if (handle) await handle.close();
        await rm(tempPath, { force: true });
        throw error;
    }
}

export function createBoardStore(workspacePath) {
    let pathsPromise;
    const getPaths = () => {
        pathsPromise ??= assertExpectedDirectory(workspacePath);
        return pathsPromise;
    };

    return {
        async get() {
            const { statePath, expected } = await getPaths();
            try {
                return await readFileBoard(statePath);
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
            }
            return withLock(path.join(expected, '.review.lock'), async () => {
                try {
                    return await readFileBoard(statePath);
                } catch (error) {
                    if (error.code !== 'ENOENT') throw error;
                }
                const sample = validateBoard(JSON.parse(await readFile(path.join(MODULE_DIR, '..', 'data', 'sample.json'), 'utf8')));
                await atomicWrite(statePath, sample);
                return clone(sample);
            });
        },

        async update(transform, expectedUpdatedAt) {
            const { statePath, expected } = await getPaths();
            return withLock(path.join(expected, '.review.lock'), async () => {
                const current = await readFileBoard(statePath);
                if (expectedUpdatedAt !== undefined && expectedUpdatedAt !== current.proposal.updatedAt) {
                    throw new BoardError('stale_update', 'The board changed since you opened this card. Refresh to see the latest update, then retry.');
                }
                const next = validateBoard(await transform(current));
                await atomicWrite(statePath, next);
                return clone(next);
            });
        },

        async reset(expectedUpdatedAt) {
            const { statePath, expected } = await getPaths();
            const sample = validateBoard(JSON.parse(await readFile(path.join(MODULE_DIR, '..', 'data', 'sample.json'), 'utf8')));
            return withLock(path.join(expected, '.review.lock'), async () => {
                const current = await readFileBoard(statePath);
                if (expectedUpdatedAt !== undefined && expectedUpdatedAt !== current.proposal.updatedAt) {
                    throw new BoardError('stale_update', 'The board changed before reset. Refresh and retry.');
                }
                const resetBoard = clone(sample);
                resetBoard.proposal.updatedAt = new Date().toISOString();
                await atomicWrite(statePath, resetBoard);
                return clone(resetBoard);
            });
        },
    };
}
