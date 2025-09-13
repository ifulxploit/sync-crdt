import "./chunk-UXIASGQL.js";

// src/core/SyncDoc.ts
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { IndexeddbPersistence } from "y-indexeddb";
var SyncDoc = class {
  constructor(options) {
    this.provider = null;
    this.persistence = null;
    this.eventTarget = new EventTarget();
    this.ydoc = new Y.Doc();
    if (options.serverUrl) {
      this.provider = new WebsocketProvider(
        options.serverUrl,
        options.room,
        this.ydoc,
        {
          connect: true,
          params: options.token ? { token: options.token } : void 0
        }
      );
      this.provider.on("status", (event) => {
        this.eventTarget.dispatchEvent(
          new CustomEvent("ready", { detail: { connected: event.status === "connected" } })
        );
      });
    }
    if (options.persistence && typeof window !== "undefined" && window.indexedDB) {
      this.persistence = new IndexeddbPersistence(options.room, this.ydoc);
    }
  }
  getMap(name) {
    return this.ydoc.getMap(name);
  }
  getArray(name) {
    return this.ydoc.getArray(name);
  }
  getText(name) {
    return this.ydoc.getText(name);
  }
  on(event, listener) {
    this.eventTarget.addEventListener(event, listener);
  }
  off(event, listener) {
    this.eventTarget.removeEventListener(event, listener);
  }
  destroy() {
    if (this.provider) {
      this.provider.disconnect();
      this.provider.destroy();
    }
    if (this.persistence) {
      this.persistence.destroy();
    }
    this.ydoc.destroy();
    this.eventTarget.dispatchEvent(new CustomEvent("destroyed"));
  }
  get connected() {
    return this.provider ? this.provider.wsconnected : false;
  }
};
export {
  SyncDoc
};
//# sourceMappingURL=index.js.map