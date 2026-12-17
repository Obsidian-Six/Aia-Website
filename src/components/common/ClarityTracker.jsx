"use client";
import { useEffect } from "react";
import {
  CONSENT_UPDATED_EVENT,
  hasAnalyticsConsent,
} from "@/utils/cookieConsent";

// Set in Vercel > Settings > Environment Variables (Production), then redeploy.
const CLARITY_PROJECT_ID = (process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "").trim();
const SCRIPT_ID = "ms-clarity";

const loadClarity = () => {
  if (document.getElementById(SCRIPT_ID)) {
    // Already loaded earlier in this visit (consent given again after a withdrawal).
    if (typeof window.clarity === "function") window.clarity("consent");
    return;
  }

  // Queue calls until the tag loads (Microsoft's standard snippet).
  window.clarity =
    window.clarity ||
    function clarityQueue(...args) {
      (window.clarity.q = window.clarity.q || []).push(args);
    };

  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_PROJECT_ID)}`;
  document.head.appendChild(script);
};

// Loads Microsoft Clarity only after the visitor allows analytics cookies.
export default function ClarityTracker() {
  useEffect(() => {
    if (!/^[a-z0-9]+$/i.test(CLARITY_PROJECT_ID)) return undefined;

    if (hasAnalyticsConsent()) loadClarity();

    const onConsentChange = (event) => {
      if (event.detail?.analytics) {
        loadClarity();
      } else if (typeof window.clarity === "function") {
        // Visitor withdrew consent: tell Clarity to stop and clear its cookies.
        window.clarity("consent", false);
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, onConsentChange);
  }, []);

  return null;
}
