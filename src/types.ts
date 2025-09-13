export interface SyncDocOptions {
  serverUrl: string;
  room: string;
  persistence?: boolean;
  token?: string;
}

export interface SyncDocEventMap {
  'ready': CustomEvent<{ connected: boolean }>;
  'update': CustomEvent<{ data: unknown }>;
  'error': CustomEvent<{ error: Error }>;
}

export type Listener<T extends keyof SyncDocEventMap> = (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  event: SyncDocEventMap[T]
) => void;