# Workflow Step-by-Step untuk Membangun dan Merilis Sync-CRDT Library

Sebagai Fullstack Developer profesional, saya akan memandu Anda melalui seluruh proses pembuatan library Sync-CRDT berdasarkan proposal yang diberikan. Workflow ini mencakup semua aspek teknis yang diperlukan untuk menghasilkan paket npm yang siap produksi.

## 🚀 Fase 0: Persiapan Lingkungan Development

### Langkah 1: Membuat Struktur Direktori Proyek
```bash

# Inisialisasi git repository
git init

# Buat struktur folder sesuai arsitektur
mkdir -p src/core src/providers src/persistence src/utils src/hooks tests examples/react .github/workflows
```

### Langkah 2: Inisialisasi Package.json
```bash
# Jalankan npm init dengan scope @ifulxploit
npm init --scope=@ifulxploit
```
Isi package.json sesuai prompt, atau gunakan konfigurasi berikut:

**File: `package.json`**
```json
{
  "name": "@ifulxploit/sync-crdt",
  "version": "0.0.0-development",
  "description": "Developer-friendly CRDT synchronization library for collaborative applications",
  "keywords": [
    "crdt",
    "realtime",
    "collaboration",
    "sync",
    "websocket",
    "yjs"
  ],
  "homepage": "https://github.com/ifulxploit/sync-crdt#readme",
  "license": "MIT",
  "author": "IfulXploit <ifulxploit@gmail.com>",
  "type": "module",
  "main": "./dist/index.cjs.js",
  "module": "./dist/index.esm.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.esm.js",
      "require": "./dist/index.cjs.js",
      "types": "./dist/index.d.ts"
    },
    "./react": {
      "import": "./dist/hooks/react.esm.js",
      "require": "./dist/hooks/react.cjs.js",
      "types": "./dist/hooks/react.d.ts"
    }
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "scripts": {
    "build": "tsup src/index.ts src/hooks/react.ts --format esm,cjs --dts --clean --sourcemap",
    "dev": "tsup src/index.ts src/hooks/react.ts --format esm,cjs --dts --watch",
    "lint": "eslint src/**/*.ts",
    "lint:fix": "eslint src/**/*.ts --fix",
    "test": "vitest run",
    "test:watch": "vitest watch",
    "test:coverage": "vitest run --coverage",
    "prepack": "npm run build",
    "semantic-release": "semantic-release"
  },
  "peerDependencies": {
    "yjs": "^13.6.0"
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.45.0",
    "tsup": "^7.0.0",
    "typescript": "^5.0.0",
    "vitest": "^0.34.0",
    "@vitest/coverage-v8": "^0.34.0",
    "yjs": "^13.6.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "publishConfig": {
    "access": "public"
  }
}
```

### Langkah 3: Setup TypeScript Configuration

**File: `tsconfig.json`**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "node",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "allowJs": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": [
    "src/**/*",
    "tests/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "**/*.test.ts"
  ]
}
```

### Langkah 4: Setup ESLint untuk Linting

**File: `.eslintrc.json`**
```json
{
  "root": true,
  "env": {
    "browser": true,
    "es2020": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "@typescript-eslint/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "2020",
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "plugins": [
    "@typescript-eslint"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-explicit-any": "warn",
    "prefer-const": "error"
  }
}
```

**File: `.eslintignore`**
```
node_modules/
dist/
coverage/
```

### Langkah 5: Setup Vitest untuk Testing

**File: `vitest.config.ts`**
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.d.ts',
      ],
    },
  },
});
```

## 🏗️ Fase 1: Implementasi Kode Inti

### Langkah 6: Implementasi Tipe Data Dasar

**File: `src/types.ts`**
```typescript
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
  event: SyncDocEventMap[T]
) => void;
```

### Langkah 7: Implementasi Kelas SyncDoc Utama

**File: `src/core/SyncDoc.ts`**
```typescript
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexedDBPersistence } from 'y-indexeddb';
import { SyncDocOptions, SyncDocEventMap, Listener } from './types';

export class SyncDoc {
  private ydoc: Y.Doc;
  private provider: WebsocketProvider | null = null;
  private persistence: IndexedDBPersistence | null = null;
  private eventTarget = new EventTarget();
  private options: SyncDocOptions;

  constructor(options: SyncDocOptions) {
    this.options = options;
    this.ydoc = new Y.Doc();

    // Setup WebSocket provider
    if (options.serverUrl) {
      this.provider = new WebsocketProvider(
        options.serverUrl,
        options.room,
        this.ydoc,
        { token: options.token }
      );

      this.provider.on('status', (event: { status: string }) => {
        this.eventTarget.dispatchEvent(
          new CustomEvent('ready', { detail: { connected: event.status === 'connected' } })
        );
      });
    }

    // Setup IndexedDB persistence if enabled
    if (options.persistence && typeof window !== 'undefined' && window.indexedDB) {
      this.persistence = new IndexedDBPersistence(options.room, this.ydoc);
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
```

### Langkah 8: Implementasi WebSocket Provider

**File: `src/providers/websocketProvider.ts`**
```typescript
import { WebsocketProvider } from 'y-websocket';

export const createWebSocketProvider = (
  serverUrl: string,
  room: string,
  ydoc: any,
  options: { token?: string } = {}
): WebsocketProvider => {
  const params = options.token ? { token: options.token } : {};
  
  return new WebsocketProvider(serverUrl, room, ydoc, {
    connect: true,
    params,
  });
};
```

### Langkah 9: Implementasi React Hooks

**File: `src/hooks/useSharedMap.ts`**
```typescript
import { useEffect, useState, useCallback } from 'react';
import { SyncDoc } from '../core/SyncDoc';
import { Y } from 'yjs';

export const useSharedMap = (
  doc: SyncDoc | null,
  mapName: string
): [Y.Map<any>, (key: string, value: any) => void, (key: string) => void] => {
  const [sharedMap, setSharedMap] = useState<Y.Map<any> | null>(null);

  useEffect(() => {
    if (!doc) return;

    const map = doc.getMap(mapName);
    setSharedMap(map);

    const observer = () => {
      setSharedMap(map);
    };

    map.observe(observer);

    return () => {
      map.unobserve(observer);
    };
  }, [doc, mapName]);

  const setValue = useCallback((key: string, value: any) => {
    if (sharedMap) {
      sharedMap.set(key, value);
    }
  }, [sharedMap]);

  const deleteValue = useCallback((key: string) => {
    if (sharedMap) {
      sharedMap.delete(key);
    }
  }, [sharedMap]);

  return [sharedMap, setValue, deleteValue];
};
```

**File: `src/hooks/react.ts`**
```typescript
export { useSharedMap } from './useSharedMap';
```

### Langkah 10: File Ekspor Utama

**File: `src/index.ts`**
```typescript
export { SyncDoc } from './core/SyncDoc';
export type { SyncDocOptions } from './core/types';
```

## 🧪 Fase 2: Setup Testing

### Langkah 11: Implementasi Unit Tests

**File: `tests/SyncDoc.test.ts`**
```typescript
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
```

## 📝 Fase 3: Dokumentasi dan Contoh

### Langkah 12: Buat README yang Komprehensif

**File: `README.md`**
```markdown
# @ifulxploit/sync-crdt

A developer-friendly CRDT synchronization library for building collaborative applications with real-time sync capabilities.

## Features

- 🤝 **Real-time Collaboration**: Sync data across multiple clients in real-time
- 💾 **Offline Support**: Built-in IndexedDB persistence for offline usage
- 🔐 **Authentication Ready**: Support for JWT tokens for secure connections
- 🏷️ **TypeScript Ready**: Full type definitions included
- 📦 **Multi-Format**: ESM, CJS, and UMD builds available
- ⚛️ **React Hooks**: First-class support for React applications

## Installation

```bash
npm install @ifulxploit/sync-crdt yjs
```

## Quick Start

```javascript
import { SyncDoc } from '@ifulxploit/sync-crdt';

// Create a new SyncDoc instance
const doc = new SyncDoc({
  serverUrl: 'wss://your-sync-server.com',
  room: 'your-room-id',
  persistence: true,
  token: 'your-auth-token' // optional
});

// Get a shared map
const users = doc.getMap('users');
users.set('user1', { name: 'John Doe', online: true });

// Listen for changes
doc.on('update', (event) => {
  console.log('Data updated:', event.detail.data);
});

// Clean up when done
doc.destroy();
```

## React Integration

```javascript
import { useSharedMap } from '@ifulxploit/sync-crdt/react';

function UserList({ syncDoc }) {
  const [users, setUser, deleteUser] = useSharedMap(syncDoc, 'users');
  
  return (
    <div>
      {Array.from(users.keys()).map(key => (
        <div key={key}>
          {users.get(key).name}
          <button onClick={() => deleteUser(key)}>Remove</button>
        </div>
      ))}
    </div>
  );
}
```

## API Reference

### SyncDoc

The main class for managing collaborative documents.

#### Constructor
```typescript
new SyncDoc(options: SyncDocOptions)
```

#### Options
- `serverUrl: string` - WebSocket server URL
- `room: string` - Room identifier for collaboration
- `persistence?: boolean` - Enable IndexedDB persistence (default: false)
- `token?: string` - Authentication token (optional)

#### Methods
- `getMap(name: string): Y.Map` - Get a shared map
- `getArray(name: string): Y.Array` - Get a shared array
- `getText(name: string): Y.Text` - Get shared text
- `on(event: string, listener: Function): void` - Add event listener
- `off(event: string, listener: Function): void` - Remove event listener
- `destroy(): void` - Clean up resources

## Server Setup

For the WebSocket provider, you need a Yjs-compatible server. You can use:

1. **y-websocket-server**: Simple Node.js server
2. **Y-Sweet**: Managed service with additional features
3. **Liveblocks**: Commercial solution with Yjs support

Example using y-websocket-server:

```bash
npm install y-websocket-server
HOST=localhost PORT=1234 npx y-websocket-server
```

## CDN Usage

You can also use the library directly from CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/@ifulxploit/sync-crdt@latest/dist/index.umd.js"></script>
<script>
  const { SyncDoc } = window.SyncCRDT;
  
  const doc = new SyncDoc({
    serverUrl: 'wss://your-server.com',
    room: 'my-room'
  });
</script>
```

## License

MIT
```

### Langkah 13: Contoh Aplikasi React

**File: `examples/react/App.tsx`**
```typescript
import React, { useState, useEffect } from 'react';
import { SyncDoc } from '../../src/core/SyncDoc';
import { useSharedMap } from '../../src/hooks/useSharedMap';

const ReactExample: React.FC = () => {
  const [syncDoc, setSyncDoc] = useState<SyncDoc | null>(null);
  const [users, setUser, deleteUser] = useSharedMap(syncDoc, 'users');
  const [newUserName, setNewUserName] = useState('');

  useEffect(() => {
    // Initialize SyncDoc
    const doc = new SyncDoc({
      serverUrl: 'ws://localhost:1234',
      room: 'react-example-room',
      persistence: true,
    });

    setSyncDoc(doc);

    return () => {
      doc.destroy();
    };
  }, []);

  const addUser = () => {
    if (newUserName.trim()) {
      setUser(Date.now().toString(), { name: newUserName, online: true });
      setNewUserName('');
    }
  };

  return (
    <div>
      <h1>Collaborative User List</h1>
      
      <div>
        <input
          type="text"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          placeholder="Enter user name"
        />
        <button onClick={addUser}>Add User</button>
      </div>

      <div>
        <h2>Users</h2>
        {users ? (
          Array.from(users.keys()).map((key) => (
            <div key={key} style={{ margin: '10px', padding: '10px', border: '1px solid #ccc' }}>
              <span>{users.get(key).name}</span>
              <button onClick={() => deleteUser(key)} style={{ marginLeft: '10px' }}>
                Remove
              </button>
            </div>
          ))
        ) : (
          <p>No users yet</p>
        )}
      </div>
    </div>
  );
};

export default ReactExample;
```

## 🔧 Fase 4: Setup CI/CD dan Automated Releases

### Langkah 14: Konfigurasi GitHub Actions

**File: `.github/workflows/ci.yml`**
```yaml
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x, 22.x]

    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
      
    - name: Run linter
      run: npm run lint
      
    - name: Run tests
      run: npm run test
      
    - name: Run coverage
      run: npm run test:coverage
      
    - name: Upload coverage reports to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/coverage-final.json

  build:
    runs-on: ubuntu-latest
    needs: test
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '22.x'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
      
    - name: Build package
      run: npm run build
      
    - name: Upload build artifacts
      uses: actions/upload-artifact@v3
      with:
        name: dist
        path: dist/
```

**File: `.github/workflows/release.yml`**
```yaml
name: Release

on:
  push:
    branches: [ main ]

jobs:
  release:
    runs-on: ubuntu-latest
    if: "!contains(github.event.head_commit.message, 'chore(release):')"
    
    steps:
    - uses: actions/checkout@v4
      with:
        fetch-depth: 0
        
    - name: Use Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '22.x'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm run test
      
    - name: Build package
      run: npm run build
      
    - name: Release
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
      run: npx semantic-release
```

### Langkah 15: Konfigurasi Semantic Release

**File: `.releaserc.json`**
```json
{
  "branches": [
    "main",
    {
      "name": "develop",
      "prerelease": "beta"
    }
  ],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/changelog",
    [
      "@semantic-release/npm",
      {
        "npmPublish": true,
        "tarballDir": "dist"
      }
    ],
    [
      "@semantic-release/github",
      {
        "assets": "dist/*.tgz"
      }
    ],
    [
      "@semantic-release/git",
      {
        "assets": ["package.json", "CHANGELOG.md"],
        "message": "chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"
      }
    ]
  ]
}
```

### Langkah 16: Setup Environment Variables untuk CI/CD (Manual Step)

⚠️ Langkah ini tidak bisa dijalankan otomatis.  
Tolong **beritahu user** bahwa mereka harus melakukan konfigurasi manual.  

➡️ Instruksi manual lengkap ada di file `manual-steps.md`.  

