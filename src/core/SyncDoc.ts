import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';
import { SyncDocOptions, SyncDocEventMap, Listener } from '../types';

export class SyncDoc {
  private ydoc: Y.Doc;
  private provider: WebsocketProvider | null = null;
  private persistence: IndexeddbPersistence | null = null;
  private eventTarget = new EventTarget();

  constructor(options: SyncDocOptions) {
    this.ydoc = new Y.Doc();

    // Setup WebSocket provider
    if (options.serverUrl) {
      this.provider = new WebsocketProvider(
        options.serverUrl,
        options.room,
        this.ydoc,
        { 
          connect: true,
          params: options.token ? { token: options.token } : undefined
        }
      );

      this.provider.on('status', (event: { status: string }) => {
        this.eventTarget.dispatchEvent(
          new CustomEvent('ready', { detail: { connected: event.status === 'connected' } })
        );
      });
    }

    // Setup IndexedDB persistence if enabled
    if (options.persistence && typeof window !== 'undefined' && window.indexedDB) {
      this.persistence = new IndexeddbPersistence(options.room, this.ydoc);
    }
  }

  getMap(name: string): Y.Map<any> {
    return this.ydoc.getMap(name);
  }

  getArray(name: string): Y.Array<any> {
    return this.ydoc.getArray(name);
  }

  getText(name: string): Y.Text {
    return this.ydoc.getText(name);
  }

  on<T extends keyof SyncDocEventMap>(event: T, listener: Listener<T>): void {
    this.eventTarget.addEventListener(event, listener as EventListener);
  }

  off<T extends keyof SyncDocEventMap>(event: T, listener: Listener<T>): void {
    this.eventTarget.removeEventListener(event, listener as EventListener);
  }

  destroy(): void {
    if (this.provider) {
      this.provider.disconnect();
      this.provider.destroy();
    }
    
    if (this.persistence) {
      this.persistence.destroy();
    }
    
    this.ydoc.destroy();
    this.eventTarget.dispatchEvent(new CustomEvent('destroyed'));
  }

  get connected(): boolean {
    return this.provider ? this.provider.wsconnected : false;
  }
}