import * as Y from 'yjs';

interface SyncDocOptions {
    serverUrl: string;
    room: string;
    persistence?: boolean;
    token?: string;
}
interface SyncDocEventMap {
    'ready': CustomEvent<{
        connected: boolean;
    }>;
    'update': CustomEvent<{
        data: unknown;
    }>;
    'error': CustomEvent<{
        error: Error;
    }>;
}
type Listener<T extends keyof SyncDocEventMap> = (event: SyncDocEventMap[T]) => void;

declare class SyncDoc {
    private ydoc;
    private provider;
    private persistence;
    private eventTarget;
    constructor(options: SyncDocOptions);
    getMap(name: string): Y.Map<any>;
    getArray(name: string): Y.Array<any>;
    getText(name: string): Y.Text;
    on<T extends keyof SyncDocEventMap>(event: T, listener: Listener<T>): void;
    off<T extends keyof SyncDocEventMap>(event: T, listener: Listener<T>): void;
    destroy(): void;
    get connected(): boolean;
}

export { SyncDoc, SyncDocOptions };
