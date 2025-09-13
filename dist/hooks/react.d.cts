import { SyncDoc } from '../index.cjs';
import * as Y from 'yjs';

declare const useSharedMap: (doc: SyncDoc | null, mapName: string) => [Y.Map<any> | null, (key: string, value: any) => void, (key: string) => void];

export { useSharedMap };
