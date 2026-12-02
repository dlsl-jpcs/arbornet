/** Uploaded photos and PDFs for the demo admin store: blobs in IndexedDB (localStorage is too small for them). */
import { fail, ok, type Result } from "./store";

const DB = "arbornet-admin-files";
const STORE = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function putFile(blob: Blob): Promise<Result<string>> {
  const id = crypto.randomUUID();
  try {
    await run("readwrite", (s) => s.put(blob, id));
    return ok(id);
  } catch {
    return fail("Couldn't store the file: this browser's storage is full or blocked.");
  }
}

export async function deleteFile(id: string): Promise<void> {
  urls.delete(id);
  try {
    await run("readwrite", (s) => s.delete(id));
  } catch {
    /* best effort: an orphaned blob is harmless */
  }
}

export async function clearFiles(): Promise<void> {
  urls.clear();
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    /* best effort */
  }
}

const urls = new Map<string, string>();

/** A displayable object URL for a stored file, or null if it's gone. Cached per id. */
export async function getFileUrl(id: string): Promise<string | null> {
  const cached = urls.get(id);
  if (cached) return cached;
  try {
    const blob = await run<Blob | undefined>("readonly", (s) => s.get(id));
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urls.set(id, url);
    return url;
  } catch {
    return null;
  }
}

export async function getFileBlob(id: string): Promise<Blob | null> {
  try {
    return (await run<Blob | undefined>("readonly", (s) => s.get(id))) ?? null;
  } catch {
    return null;
  }
}
