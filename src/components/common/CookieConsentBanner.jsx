"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, Settings2, ShieldCheck, X } from "lucide-react";
import {
  CONSENT_RESET_EVENT,
  getStoredCookieConsent,
  OPEN_COOKIE_PREFERENCES_EVENT,
  saveCookieConsent,
} from "@/utils/cookieConsent";

export default function CookieConsentBanner() {
  const [hydrated, setHydrated] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const existing = getStoredCookieConsent();
    if (existing) {
      window.aiaCookieConsent = existing;
      setAnalyticsEnabled(Boolean(existing.analytics));
      setBannerVisible(false);
    } else {
      setBannerVisible(true);
    }
    setHydrated(true);

    const handleOpenPreferences = () => {
      const current = getStoredCookieConsent();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setPreferencesOpen(true);
    };

    // Visitor was deleted by the admin: ask for cookie consent again
    const handleConsentReset = () => {
      setAnalyticsEnabled(false);
      setPreferencesOpen(false);
      setBannerVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, handleOpenPreferences);
    window.addEventListener(CONSENT_RESET_EVENT, handleConsentReset);
    return () => {
      window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, handleOpenPreferences);
      window.removeEventListener(CONSENT_RESET_EVENT, handleConsentReset);
    };
  }, []);

  const handleAcceptAll = () => {
    saveCookieConsent({ analytics: true });
    setAnalyticsEnabled(true);
    setBannerVisible(false);
    setPreferencesOpen(false);
  };

  const handleRejectAll = () => {
    saveCookieConsent({ analytics: false });
    setAnalyticsEnabled(false);
    setBannerVisible(false);
    setPreferencesOpen(false);
  };

  const handleSavePreferences = () => {
    saveCookieConsent({ analytics: analyticsEnabled });
    setBannerVisible(false);
    setPreferencesOpen(false);
  };

  if (!hydrated) return null;
  if (!bannerVisible && !preferencesOpen) return null;

  return (
    <>
      {bannerVisible && !preferencesOpen && (
        <aside
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[9990] border-t border-slate-200 bg-white/95 p-4 shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur sm:p-5 print:hidden"
        >
          <div className="mx-auto flex max-w-[1240px] flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#20466C]/10 text-[#20466C] sm:inline-flex">
                <Cookie size={18} />
              </span>
              <div className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                <p className="font-semibold text-[#1E293B]">
                  We value your privacy
                </p>
                <p className="mt-0.5">
                  We use essential cookies to keep forms, downloads, and reader access working reliably, and optional analytics preferences to understand site usage. Read our{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-[#20466C] underline underline-offset-2 hover:text-[#E25238]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
              <button
                type="button"
                onClick={() => setPreferencesOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition hover:bg-slate-50"
              >
                <Settings2 size={14} />
                Manage Preferences
              </button>
              <button
                type="button"
                onClick={handleRejectAll}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="rounded-lg bg-[#E25238] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C9412B]"
              >
                Accept
              </button>
            </div>
          </div>
        </aside>
      )}

      {preferencesOpen && (
        <div
          className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/55 p-4 print:hidden"
          onClick={() => setPreferencesOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-preferences-title"
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreferencesOpen(false)}
              aria-label="Close cookie preferences"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 text-[#20466C]">
              <ShieldCheck size={20} />
              <h2
                id="cookie-preferences-title"
                className="text-lg font-bold text-[#1E293B]"
              >
                Cookie Preferences
              </h2>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Choose which cookie categories you allow on the AIA website. For details, view our{" "}
              <Link
                href="/privacy-policy"
                onClick={() => setPreferencesOpen(false)}
                className="font-semibold text-[#20466C] underline underline-offset-2 hover:text-[#E25238]"
              >
                Privacy Policy
              </Link>
              .
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#1E293B]">
                    Essential Cookies
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Always active for core security, article access verification, and protected document downloads.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  Always On
                </span>
              </div>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300">
                <div>
                  <p className="text-sm font-semibold text-[#1E293B]">
                    Analytics Cookies
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Helps us measure portal usage and improve member resources once analytics tools are enabled.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#E25238]"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleRejectAll}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                className="rounded-lg border border-[#20466C] bg-white px-4 py-2 text-xs font-semibold text-[#20466C] transition hover:bg-slate-50"
              >
                Save Preferences
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="rounded-lg bg-[#E25238] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C9412B]"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
