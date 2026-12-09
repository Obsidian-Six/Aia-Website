"use client";

import React from "react";
import Link from "next/link";

export default function FormPrivacyConsent({
  id = "privacy-consent",
  checked = false,
  onChange,
  error = "",
  disabled = false,
  variant = "light",
  purpose = "to process and respond to your submission",
  className = "",
}) {
  const isDark = variant === "dark";

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={`flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed ${
          isDark ? "text-white/85" : "text-[#414B59]"
        }`}
      >
        <input
          id={id}
          type="checkbox"
          checked={Boolean(checked)}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 accent-[#E25238] disabled:cursor-not-allowed"
        />
        <span>
          I consent to Automation Industry Association (AIA) collecting and processing the information provided in this form {purpose}, in accordance with the{" "}
          <Link
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className={`font-semibold underline underline-offset-2 ${
              isDark
                ? "text-white hover:text-[#F5C8C1]"
                : "text-[#20466C] hover:text-[#E25238]"
            }`}
          >
            Privacy Policy
          </Link>
          . <span className={isDark ? "text-[#FCA5A5]" : "text-red-500"}>*</span>
        </span>
      </label>

      {error && (
        <p
          className={`mt-1.5 text-xs font-medium ${
            isDark ? "text-[#FCA5A5]" : "text-red-600"
          }`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
