"use client";

import { useEffect, useState } from "react";

// Same email the Contact Us page shows (Contact Details CMS). Used in the header
// and article pages so changing it in the CMS changes it everywhere.
export const DEFAULT_CONTACT_EMAIL = "director@aia-india.org";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let emailPromise = null;

const loadContactEmail = () => {
  emailPromise ??= fetch(`${API_URL}/contact-details`)
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((result) => {
      const entry = (Array.isArray(result?.data) ? result.data : []).find(
        (item) => item?.type === "email" && EMAIL_RE.test(String(item.value || "").trim())
      );
      return entry ? String(entry.value).trim() : DEFAULT_CONTACT_EMAIL;
    })
    .catch(() => {
      emailPromise = null;
      return DEFAULT_CONTACT_EMAIL;
    });
  return emailPromise;
};

export default function useContactEmail() {
  const [email, setEmail] = useState(DEFAULT_CONTACT_EMAIL);

  useEffect(() => {
    let active = true;
    loadContactEmail().then((value) => {
      if (active) setEmail(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return email;
}
