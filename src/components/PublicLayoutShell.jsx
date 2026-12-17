"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CookieConsentBanner from "./common/CookieConsentBanner";
import ClarityTracker from "./common/ClarityTracker";
import VisitorResetHandler from "./common/VisitorResetHandler";

export default function PublicLayoutShell({ children }) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  const isAdminPage =
    normalizedPath === "/admin" ||
    normalizedPath.startsWith("/admin/");

  const isStandalonePage =
    isAdminPage ||
    normalizedPath === "/manufacturers-self-assessment";

  if (isStandalonePage) {
    return (
      <>
        {children}
        {!isAdminPage && <CookieConsentBanner />}
        {!isAdminPage && <ClarityTracker />}
        {!isAdminPage && <VisitorResetHandler />}
      </>
    );
  }

  const hideHeaderFooter = normalizedPath === "/request-form/membership";

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans selection:bg-[#0B1B2B] selection:text-white">
      {!hideHeaderFooter && <Navbar />}
      <div className="flex-1">{children}</div>
      {!hideHeaderFooter && <Footer />}
      <CookieConsentBanner />
      <ClarityTracker />
      <VisitorResetHandler />
    </div>
  );
}
