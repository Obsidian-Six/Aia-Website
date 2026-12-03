"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyAdmin } from "../services/adminAuth.js";

export default function ProtectedAdminRoute({ children }) {
  const router = useRouter();
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let isMounted = true;

    const checkAdmin = async () => {
      try {
        const admin = await verifyAdmin();

        if (!isMounted) return;
        if (admin) {
          setStatus("authenticated");
        } else {
          setStatus("unauthenticated");
          router.replace("/admin/login");
        }
      } catch (error) {
        if (isMounted) {
          setStatus("unauthenticated");
          router.replace("/admin/login");
        }
      }
    };

    checkAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (status === "checking" || status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-9 h-9 border-4 border-[#E25238] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">
            Verifying administrator access...
          </p>
        </div>
      </div>
    );
  }

  return children;
}
