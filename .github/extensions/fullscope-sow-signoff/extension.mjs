import { CanvasError, createCanvas, joinSession } from '@github/copilot-sdk/extension';
import declaration from './extension.json' with { type: 'json' };
import { BoardError, applyReviewAction, createBoardStore, createNextVersion, workspaceForExtension } from './lib/board.mjs';
import { startBoardServer } from './lib/server.mjs';

const workspacePath = workspaceForExtension(import.meta.url);
let joined;
const instances = new Map();
const log = (message, level = 'info') => {
    joined?.log(`SOW Review Board: ${message}`, { level, ephemeral: true });
};

function toCanvasError(error) {
    if (error instanceof CanvasError) return error;
    if (error instanceof BoardError) return new CanvasError(error.code, error.message);
    throw error;
}

function getStore() {
    return createBoardStore(workspacePath);
}

const handlers = {
    get_review_board: async () => {
        try {
            return await getStore().get();
        } catch (error) {
            throw toCanvasError(error);
        }
    },
    update_review_card: async ({ input }) => {
        try {
            const store = getStore();
            const actor = ['request_changes', 'record_demo_signoff'].includes(input.action)
                ? 'Simulated reviewer'
                : 'PM (demo)';
            return await store.update((board) => applyReviewAction(board, input, actor));
        } catch (error) {
            throw toCanvasError(error);
        }
    },
    create_sow_version: async ({ input }) => {
        try {
            const store = getStore();
            return await store.update((board) => createNextVersion(board, input.newVersion));
        } catch (error) {
            throw toCanvasError(error);
        }
    },
    reset_demo_board: async () => {
        try {
            return await getStore().reset();
        } catch (error) {
            throw toCanvasError(error);
        }
    },
};

const canvas = createCanvas({
    ...declaration.canvases[0],
    actions: declaration.canvases[0].actions.map((action) => ({
        ...action,
        handler: handlers[action.name],
    })),
    async open({ instanceId }) {
        try {
            const store = getStore();
            await store.get();
            const existing = instances.get(instanceId);
            if (existing) {
                return { url: existing.server.url, title: 'SOW Review Board', status: 'Fictional demo board; sign-offs are simulated.' };
            }
            const server = await startBoardServer({ store, log });
            instances.set(instanceId, { server });
            return { url: server.url, title: 'SOW Review Board', status: 'Fictional demo board; sign-offs are simulated.' };
        } catch (error) {
            throw toCanvasError(error);
        }
    },
    async onClose({ instanceId }) {
        const instance = instances.get(instanceId);
        if (!instance) return;
        await instance.server.close();
        instances.delete(instanceId);
    },
});

joined = await joinSession({ canvases: [canvas] });
