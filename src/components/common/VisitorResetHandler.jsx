"use client";
import { useEffect } from "react";
import { clearCookieConsent } from "@/utils/cookieConsent";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

// Set by the server when the admin deleted this browser's visitor profile.
const RESET_COOKIE_NAME = "aia_reset_local";

// Browser data tied to a visitor that must go when the visitor is deleted.
const LOCAL_STORAGE_KEYS = [
  "aia_newsletter_popup_state",
  "aia_contact_last_submitted_at",
];
const SESSION_STORAGE_KEYS = ["aia_general_inquiry_popup_shown"];

const hasResetCookie = () =>
  document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${RESET_COOKIE_NAME}=`));

const resetLocalVisitorData = () => {
  for (const key of LOCAL_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage may be blocked
    }
  }
  for (const key of SESSION_STORAGE_KEYS) {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Storage may be blocked
    }
  }

  document.cookie = `${RESET_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;

  // Also stops analytics and shows the cookie banner again.
  clearCookieConsent();
};

// When the admin deletes a visitor in the CMS, the next page load in that
// browser starts fresh: visitor cookies (cleared by the server), cookie
// consent, newsletter and contact-form flags.
export default function VisitorResetHandler() {
  useEffect(() => {
    let cancelled = false;

    const applyResetIfFlagged = () => {
      if (!cancelled && hasResetCookie()) resetLocalVisitorData();
    };

    // The flag may already be set by another request (e.g. a brochure check).
    applyResetIfFlagged();

    fetch(`${API_URL}/visitor/status`, { credentials: "include", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(applyResetIfFlagged)
      .catch(() => {
        // Network errors: try again on the next page load
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
