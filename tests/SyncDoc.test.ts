import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SyncDoc } from '../src/core/SyncDoc';

// Mock y-websocket and y-indexeddb
vi.mock('y-websocket', () => ({
  WebsocketProvider: vi.fn().mockImplementation(() => ({
    on: vi.fn(),
    disconnect: vi.fn(),
    destroy: vi.fn(),
    wsconnected: true,
  })),
}));

vi.mock('y-indexeddb', () => ({
  IndexedDBPersistence: vi.fn().mockImplementation(() => ({
    destroy: vi.fn(),
  })),
}));

describe('SyncDoc', () => {
  let syncDoc: SyncDoc;

  beforeEach(() => {
    syncDoc = new SyncDoc({
      serverUrl: 'ws://localhost:1234',
      room: 'test-room',
      persistence: true,
    });
  });

  afterEach(() => {
    syncDoc.destroy();
  });

  it('should create a SyncDoc instance', () => {
    expect(syncDoc).toBeInstanceOf(SyncDoc);
  });

  it('should get a shared map', () => {
    const map = syncDoc.getMap('test-map');
    expect(map).toBeDefined();
  });

  it('should get a shared array', () => {
    const array = syncDoc.getArray('test-array');
    expect(array).toBeDefined();
  });

  it('should get shared text', () => {
    const text = syncDoc.getText('test-text');
    expect(text).toBeDefined();
  });

  it('should report connection status', () => {
    expect(syncDoc.connected).toBe(true);
  });
});