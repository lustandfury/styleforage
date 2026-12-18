import * as fs from 'fs';
import * as path from 'path';
// Static import: the Functions v2 bundler only ships packages it can see imported
import { connectLambda, getStore } from '@netlify/blobs';

// Local storage directory for development
const LOCAL_STORAGE_DIR = path.join(process.cwd(), '.netlify', 'blobs-data');

/**
 * Ensure the local storage directory exists
 */
function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Get the file path for a key in local storage
 */
function getFilePath(storeName: string, key: string): string {
  // Replace slashes in key with double underscores to flatten the path
  const safeKey = key.replace(/\//g, '__');
  return path.join(LOCAL_STORAGE_DIR, storeName, safeKey);
}

/**
 * Local file-based store implementation for development
 */
class LocalStore {
  private storeName: string;

  constructor(storeName: string) {
    this.storeName = storeName;
    ensureDir(path.join(LOCAL_STORAGE_DIR, storeName));
  }

  async get(key: string, options?: { type?: 'json' | 'text' | 'arrayBuffer'; consistency?: 'strong' | 'eventual' }): Promise<unknown> {
    const filePath = getFilePath(this.storeName, key);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const data = fs.readFileSync(filePath);
    if (options?.type === 'json') {
      return JSON.parse(data.toString('utf-8'));
    }
    if (options?.type === 'arrayBuffer') {
      return data.buffer;
    }
    return data.toString('utf-8');
  }

  async set(key: string, value: string | Buffer | ArrayBuffer): Promise<void> {
    const filePath = getFilePath(this.storeName, key);
    ensureDir(path.dirname(filePath));
    
    if (value instanceof ArrayBuffer) {
      fs.writeFileSync(filePath, Buffer.from(value));
    } else if (Buffer.isBuffer(value)) {
      fs.writeFileSync(filePath, value);
    } else {
      fs.writeFileSync(filePath, value, 'utf-8');
    }
  }

  async setJSON(key: string, value: unknown): Promise<void> {
    const filePath = getFilePath(this.storeName, key);
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8');
  }

  async delete(key: string): Promise<void> {
    const filePath = getFilePath(this.storeName, key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  async getWithMetadata(key: string, options?: { type?: 'json' | 'text' | 'arrayBuffer' }): Promise<{ data: unknown; metadata: Record<string, string> } | null> {
    const filePath = getFilePath(this.storeName, key);
    const metaPath = filePath + '.meta';
    
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const rawData = fs.readFileSync(filePath);
    let metadata: Record<string, string> = {};
    
    if (fs.existsSync(metaPath)) {
      metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    }

    let data: unknown;
    if (options?.type === 'json') {
      data = JSON.parse(rawData.toString('utf-8'));
    } else if (options?.type === 'arrayBuffer') {
      data = rawData.buffer;
    } else {
      data = rawData.toString('utf-8');
    }

    return { data, metadata };
  }

  async setWithMetadata(key: string, value: string | Buffer | ArrayBuffer, metadata: Record<string, string>): Promise<void> {
    const filePath = getFilePath(this.storeName, key);
    const metaPath = filePath + '.meta';
    ensureDir(path.dirname(filePath));
    
    // Write data
    if (value instanceof ArrayBuffer) {
      fs.writeFileSync(filePath, Buffer.from(value));
    } else if (Buffer.isBuffer(value)) {
      fs.writeFileSync(filePath, value);
    } else {
      fs.writeFileSync(filePath, value, 'utf-8');
    }
    
    // Write metadata
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
  }
}

/**
 * Store interface that matches what we need from Netlify Blobs
 */
export interface Store {
  /**
   * consistency 'strong' reads the latest write (Functions v2 only); in v1 functions it
   * falls back to the default eventual read, which can be up to ~60s stale.
   */
  get(key: string, options?: { type?: 'json' | 'text' | 'arrayBuffer'; consistency?: 'strong' | 'eventual' }): Promise<unknown>;
  set(key: string, value: string | Buffer | ArrayBuffer): Promise<void>;
  setJSON(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
  getWithMetadata(key: string, options?: { type?: 'json' | 'text' | 'arrayBuffer' }): Promise<{ data: unknown; metadata: Record<string, string> } | null>;
  setWithMetadata(key: string, value: string | Buffer | ArrayBuffer, metadata: Record<string, string>): Promise<void>;
}

// Cache for store instances
const storeCache = new Map<string, Store>();

/**
 * Get a store that works in both local dev and production.
 * Uses local file storage when running `netlify dev` locally.
 * In production, pass the handler event so Netlify Blobs can use connectLambda(event) before getStore (required for Lambda compatibility).
 */
export function getStorage(storeName: string, lambdaEvent?: unknown): Store {
  // Only use local file storage when explicitly in local dev mode
  // NETLIFY_DEV is set when running `netlify dev` locally
  const isLocalDev = !!process.env.NETLIFY_DEV;

  if (isLocalDev) {
    if (storeCache.has(storeName)) {
      return storeCache.get(storeName)!;
    }
    console.log(`[Storage] Using local file storage for "${storeName}" (NETLIFY_DEV detected)`);
    const localStore = new LocalStore(storeName);
    storeCache.set(storeName, localStore);
    return localStore;
  }

  // Production: use Netlify Blobs. Must call connectLambda(event) before getStore when running in Lambda.
  try {
    // v1 (Lambda) events carry the Blobs context in event.blobs. Functions v2 set it
    // globally instead (including the uncached URL that strong reads need).
    if (lambdaEvent != null && typeof (lambdaEvent as { blobs?: unknown }).blobs === 'string') {
      connectLambda(lambdaEvent as Parameters<typeof connectLambda>[0]);
    }
    // NOTE: consistency: 'strong' is NOT usable in v1 (Lambda) functions. It
    // requires an 'uncachedEdgeURL' in the environment context, but
    // connectLambda() never populates that field (confirmed in @netlify/blobs
    // source, v8 through v11), so a strong read throws BlobsConsistencyError.
    // get() below falls back to an eventual read in that case. Functions v2
    // get the full context, so strong reads work there. Elsewhere, handle
    // read-after-write staleness at the call site (e.g. use a mutation's
    // response body directly rather than re-fetching the list after writing).
    const netlifyStore = getStore(storeName);

    console.log(`[Storage] Using Netlify Blobs for "${storeName}"`);

    const store: Store = {
      get: async (key, options) => {
        if (options?.consistency !== 'strong') return netlifyStore.get(key, options);
        try {
          return await netlifyStore.get(key, options);
        } catch (error) {
          if ((error as Error)?.name !== 'BlobsConsistencyError') throw error;
          (globalThis as { __strongFallback?: boolean }).__strongFallback = true; // TEMPORARY diagnostics
          return netlifyStore.get(key, { ...options, consistency: 'eventual' });
        }
      },
      set: (key, value) => netlifyStore.set(key, value as string),
      setJSON: (key, value) => netlifyStore.setJSON(key, value),
      delete: (key) => netlifyStore.delete(key),
      getWithMetadata: (key, options) =>
        netlifyStore.getWithMetadata(key, options as { type: 'json' }) as Promise<{ data: unknown; metadata: Record<string, string> } | null>,
      setWithMetadata: (key, value, metadata) => netlifyStore.set(key, value as string, { metadata }),
    };

    // Do not cache when using per-request connectLambda so each request gets correct context
    if (lambdaEvent == null) {
      storeCache.set(storeName, store);
    }
    return store;
  } catch (error) {
    console.error(`[Storage] Failed to initialize Netlify Blobs:`, error);
    throw error;
  }
}
