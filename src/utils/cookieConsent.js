const CONSENT_STORAGE_KEY = "aia_cookie_consent_v1";
const CONSENT_COOKIE_NAME = "aia_cookie_consent";
const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

export const CONSENT_UPDATED_EVENT = "aia:cookie-consent-updated";
export const OPEN_COOKIE_PREFERENCES_EVENT = "aia:open-cookie-preferences";
export const CONSENT_RESET_EVENT = "aia:cookie-consent-reset";

export function normalizeConsent(value) {
  if (!value || typeof value !== "object") return null;
  return {
    version: 1,
    necessary: true,
    analytics: Boolean(value.analytics),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
  };
}

export function getStoredCookieConsent() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = normalizeConsent(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }

  try {
    const cookieMatch = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${CONSENT_COOKIE_NAME}=`));
    if (cookieMatch) {
      const decoded = decodeURIComponent(
        cookieMatch.slice(CONSENT_COOKIE_NAME.length + 1)
      );
      return normalizeConsent(JSON.parse(decoded));
    }
  } catch {
    // Ignore malformed cookie values.
  }

  return null;
}

export function saveCookieConsent({ analytics = false } = {}) {
  const nextConsent = normalizeConsent({
    version: 1,
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  });

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextConsent));
    } catch {
      // Ignore storage quota errors.
    }

    try {
      const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
        JSON.stringify(nextConsent)
      )}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
    } catch {
      // Ignore cookie write errors.
    }

    window.aiaCookieConsent = nextConsent;
    window.dispatchEvent(
      new CustomEvent(CONSENT_UPDATED_EVENT, { detail: nextConsent })
    );
  }

  return nextConsent;
}

export function hasAnalyticsConsent() {
  return Boolean(getStoredCookieConsent()?.analytics);
}

export function openCookiePreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
}

// Forget the visitor's cookie choice so the banner asks again (used when the
// admin deleted this visitor). Analytics trackers are told consent is off.
export function clearCookieConsent() {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
  }

  try {
    document.cookie = `${CONSENT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
  }

  window.aiaCookieConsent = null;
  window.dispatchEvent(
    new CustomEvent(CONSENT_UPDATED_EVENT, { detail: { analytics: false } })
  );
  window.dispatchEvent(new Event(CONSENT_RESET_EVENT));
}
