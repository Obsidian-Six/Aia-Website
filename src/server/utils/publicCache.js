const globalForCache = globalThis;

if (!globalForCache.__aiaPublicCacheState) {
  globalForCache.__aiaPublicCacheState = {
    entries: new Map(),
    inFlight: new Map(),
    generations: new Map(),
  };
}

const state = globalForCache.__aiaPublicCacheState;

const getGeneration = (key) => state.generations.get(key) || 0;

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

/**
 * Coalesces concurrent loads and caches public list responses for a short TTL.
 * On persistent Node servers, serves slightly stale data while revalidating in background.
 */
export async function cachedFetch(key, ttlMs, loader, staleMs = 15 * 60_000) {
  const now = Date.now();
  const hit = state.entries.get(key);

  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  const refresh = () => {
    if (state.inFlight.has(key)) {
      return state.inFlight.get(key);
    }

    const startGeneration = getGeneration(key);

    const promise = Promise.resolve()
      .then(loader)
      .then((value) => {
        if (getGeneration(key) === startGeneration) {
          state.entries.set(key, {
            value,
            expiresAt: Date.now() + ttlMs,
            staleUntil: Date.now() + ttlMs + staleMs,
          });
        }
        return value;
      })
      .finally(() => {
        if (state.inFlight.get(key) === promise) {
          state.inFlight.delete(key);
        }
      });

    state.inFlight.set(key, promise);
    return promise;
  };

  if (!IS_SERVERLESS && hit && hit.staleUntil > now) {
    refresh().catch((err) => {
      console.error(`[Public Cache] Background refresh failed (${key}):`, err?.message || err);
    });
    return hit.value;
  }

  return refresh();
}

/**
 * Invalidates cached entries matching the given prefix and voids stale in-flight writes.
 */
export function invalidatePublicCache(prefix = "") {
  for (const key of state.entries.keys()) {
    if (!prefix || key.startsWith(prefix)) {
      state.entries.delete(key);
      state.generations.set(key, getGeneration(key) + 1);
    }
  }

  for (const key of state.inFlight.keys()) {
    if (!prefix || key.startsWith(prefix)) {
      state.generations.set(key, getGeneration(key) + 1);
    }
  }
}
