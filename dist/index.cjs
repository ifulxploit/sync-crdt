"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  SyncDoc: () => SyncDoc
});
module.exports = __toCommonJS(src_exports);

// src/core/SyncDoc.ts
var Y = __toESM(require("yjs"), 1);
var import_y_websocket = require("y-websocket");
var import_y_indexeddb = require("y-indexeddb");
var SyncDoc = class {
  constructor(options) {
    this.provider = null;
    this.persistence = null;
    this.eventTarget = new EventTarget();
    this.ydoc = new Y.Doc();
    if (options.serverUrl) {
      this.provider = new import_y_websocket.WebsocketProvider(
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
      this.persistence = new import_y_indexeddb.IndexeddbPersistence(options.room, this.ydoc);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SyncDoc
});
//# sourceMappingURL=index.cjs.map