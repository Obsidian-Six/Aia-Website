const DB_NAME = "aia_cms_drafts";
const STORE_NAME = "event_drafts";
const DB_VERSION = 1;
const LS_PREFIX = "aia_event_draft_fallback:";

function openDraftDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
  });
}

function stripNonJsonFiles(value) {
  if (typeof File !== "undefined" && value instanceof File) return undefined;
  if (typeof Blob !== "undefined" && value instanceof Blob) return undefined;
  if (Array.isArray(value)) return value.map(stripNonJsonFiles);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const next = stripNonJsonFiles(v);
      if (next !== undefined) out[k] = next;
    }
    return out;
  }
  return value;
}

/**
 * Saves an event form draft (including File/Blob attachments) to IndexedDB,
 * with a text-only localStorage backup if IndexedDB is unavailable.
 */
export async function saveEventDraft(key, payload) {
  if (typeof window === "undefined" || !key) return null;

  const record = {
    key,
    updatedAt: Date.now(),
    payload,
  };

  try {
    const db = await openDraftDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage without binary File objects.
  }

  try {
    const jsonFallback = {
      key,
      updatedAt: record.updatedAt,
      payload: stripNonJsonFiles(payload),
    };
    window.localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(jsonFallback));
  } catch {
    // Ignore quota / private browsing errors.
  }

  return record.updatedAt;
}

/**
 * Loads a saved event draft by key from IndexedDB (falling back to localStorage).
 */
export async function loadEventDraft(key) {
  if (typeof window === "undefined" || !key) return null;

  try {
    const db = await openDraftDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record?.payload) return record;
  } catch {
    // Fall back to localStorage below.
  }

  try {
    const raw = window.localStorage.getItem(`${LS_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.payload ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Clears a saved draft from both IndexedDB and localStorage.
 */
export async function clearEventDraft(key) {
  if (typeof window === "undefined" || !key) return;

  try {
    const db = await openDraftDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors.
  }

  try {
    window.localStorage.removeItem(`${LS_PREFIX}${key}`);
  } catch {
    // Ignore storage errors.
  }
}
