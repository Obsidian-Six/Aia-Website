"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLogin from "./AdminLogin.jsx";
import { verifyAdmin } from "../services/adminAuth.js";

export default function AdminLoginRoute() {
  const router = useRouter();
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const admin = await verifyAdmin();

      if (!active) return;
      if (admin) {
        setStatus("authenticated");
        router.replace("/admin/dashboard");
      } else {
        setStatus("unauthenticated");
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  if (status === "checking" || status === "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#E25238] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <AdminLogin />;
}
