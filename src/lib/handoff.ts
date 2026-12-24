import { base } from './paths';

/**
 * Carries files from one page to the next (homepage drop → tool, or one tool's
 * result → another tool) through IndexedDB, so they never leave the device.
 * The receiving page deletes them as it reads them.
 */
const DB = 'ck-handoff';
const STORE = 'files';
const KEY = 'pending';
const HASH = '#files';

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

/** Open a tool page with these files already loaded. */
export async function openToolWith(slug: string, files: File[]): Promise<void> {
  let hash = '';
  try {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(files, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
    db.close();
    hash = HASH;
  } catch {
    /* storage blocked or full — the tool page still opens, just empty */
  }
  location.assign(`${base}${slug}/${hash}`);
}

/** Read and delete whatever was handed over; anything left by an abandoned visit is dropped. */
export async function takeFiles(): Promise<File[]> {
  const expected = location.hash === HASH;
  if (expected) history.replaceState(null, '', location.pathname + location.search);
  try {
    const db = await open();
    const files = await new Promise<File[]>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const req = tx.objectStore(STORE).get(KEY);
      tx.objectStore(STORE).delete(KEY);
      tx.oncomplete = () => resolve((req.result as File[] | undefined) ?? []);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
    db.close();
    return expected ? files : [];
  } catch {
    return [];
  }
}
