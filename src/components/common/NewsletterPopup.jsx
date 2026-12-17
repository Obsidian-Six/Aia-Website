"use client";
import React, { useEffect, useState } from "react";
import { Mail, X, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";

const STORAGE_KEY = "aia_newsletter_popup_state";
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");
let mountedId = 0;
let activeOwnerId = null;

export function openNewsletterPopup() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("aia:open-newsletter"));
  }
}

export default function NewsletterPopup() {
  const [instanceId] = useState(() => ++mountedId);
  const [isPrimary, setIsPrimary] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (activeOwnerId !== null && activeOwnerId !== instanceId) {
      return;
    }
    activeOwnerId = instanceId;
    setIsPrimary(true);

    const handleOpen = () => {
      setError("");
      setSubmitted(false);
      setOpen(true);
    };
    window.addEventListener("aia:open-newsletter", handleOpen);

    let timer = null;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        timer = setTimeout(() => {
          setOpen(true);
        }, 12000);
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      if (activeOwnerId === instanceId) {
        activeOwnerId = null;
      }
      window.removeEventListener("aia:open-newsletter", handleOpen);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const handleClose = () => {
    setOpen(false);
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        window.localStorage.setItem(STORAGE_KEY, "dismissed");
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!consent) {
      setError("Please accept the Privacy Policy to subscribe.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/form-submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "newsletter",
          sourcePage: window.location.pathname,
          data: {
            email: trimmedEmail,
            name: trimmedEmail.split("@")[0],
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Unable to subscribe right now.");
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, "subscribed");
      } catch {
        // Ignore storage errors
      }
      setSubmitted(true);
      setEmail("");
      setConsent(false);
      setTimeout(() => {
        setOpen(false);
      }, 1500);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isPrimary || !open) return null;

  return (
    <div
      data-aia-newsletter-root={instanceId}
      onClick={handleClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newsletter-popup-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          aria-label="Close newsletter popup"
          className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>

        {submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={26} />
            </div>
            <h3
              id="newsletter-popup-title"
              className="mt-4 text-xl font-semibold text-[#172033]"
            >
              Subscribed!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Thank you for subscribing to AIA newsletters and association updates.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 rounded-lg bg-[#E25238] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9452e]"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1EE] text-[#E25238]">
              <Mail size={22} />
            </div>

            <h3
              id="newsletter-popup-title"
              className="mt-4 text-xl font-semibold text-[#172033]"
            >
              Subscribe to AIA Updates
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Get newsletters, event invitations, and smart manufacturing insights
              directly in your inbox.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#172033] outline-none transition focus:border-[#E25238] focus:ring-2 focus:ring-[#E25238]/15"
                  required
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-slate-600">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    setError("");
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#E25238]"
                />
                <span>
                  I agree to receive AIA newsletters and accept the{" "}
                  <Link
                    href="/privacy-policy"
                    onClick={() => setOpen(false)}
                    className="font-semibold text-[#E25238] underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {error && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E25238] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9452e] disabled:opacity-60"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  {submitting ? "Subscribing..." : "Subscribe"}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  No thanks
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
