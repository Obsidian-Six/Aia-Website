const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");

export async function getVisitorAccessState() {
  if (typeof window === "undefined") {
    return { hasFormSubmitted: false, hasContentAccess: false };
  }

  try {
    const response = await fetch(`${API_BASE}/visitor/access`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      return { hasFormSubmitted: false, hasContentAccess: false };
    }
    const data = await response.json();
    return {
      hasFormSubmitted: Boolean(data?.hasFormSubmitted),
      hasContentAccess: Boolean(data?.hasContentAccess),
    };
  } catch {
    return { hasFormSubmitted: false, hasContentAccess: false };
  }
}

export async function recordVisitorActivityNow({
  type,
  details,
  module = "",
  resourceId = "",
  sourcePage = "",
} = {}) {
  if (typeof window === "undefined" || !type || !details) return { tracked: false };

  try {
    const response = await fetch(`${API_BASE}/visitor/activity`, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        details,
        module,
        resourceId: resourceId ? String(resourceId) : "",
        sourcePage: sourcePage || window.location.pathname || "",
      }),
    });
    if (!response.ok) return { tracked: false };
    return await response.json();
  } catch {
    return { tracked: false };
  }
}

export function trackVisitorActivity({
  type,
  details,
  module = "",
  resourceId = "",
  sourcePage = "",
} = {}) {
  if (typeof window === "undefined" || !type || !details) return;

  const payload = JSON.stringify({
    type,
    details,
    module,
    resourceId: resourceId ? String(resourceId) : "",
    sourcePage: sourcePage || window.location.pathname || "",
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(`${API_BASE}/visitor/activity`, blob)) {
        return;
      }
    }

    fetch(`${API_BASE}/visitor/activity`, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: payload,
    }).catch(() => {});
  } catch {
    // Non-blocking activity tracking
  }
}
