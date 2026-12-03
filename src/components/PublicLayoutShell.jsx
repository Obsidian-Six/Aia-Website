"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function PublicLayoutShell({ children }) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  const isStandalonePage =
    normalizedPath === "/admin" ||
    normalizedPath.startsWith("/admin/") ||
    normalizedPath === "/manufacturers-self-assessment";

  if (isStandalonePage) {
    return <>{children}</>;
  }

  const hideHeaderFooter = normalizedPath === "/request-form/membership";

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans selection:bg-[#0B1B2B] selection:text-white">
      {!hideHeaderFooter && <Navbar />}
      <div className="flex-1">{children}</div>
      {!hideHeaderFooter && <Footer />}
    </div>
  );
}
