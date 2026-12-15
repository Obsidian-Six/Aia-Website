"use client";
import React from "react";
import { ArrowRight, UserRound } from "lucide-react";
import FormPrivacyConsent from "@/components/common/FormPrivacyConsent";

const inputClass =
  "mt-2 w-full rounded-lg border border-[#DDE1E8] bg-white px-4 py-3.5 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#E25238] focus:ring-2 focus:ring-[#E25238]/10";

const labelClass = "text-sm font-semibold text-[#293449]";

const SelfAssessmentStepOne = ({
  participant,
  functionOptions,
  onChange,
  privacyConsent = false,
  onPrivacyConsentChange,
  onContinue,
  error,
}) => {
  return (
    <div>
      <div className="mb-9">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#E25238]">
          Manufacturers Self-Assessment
        </p>

        <div className="mb-5 flex items-center gap-3">
          <span className="h-1.5 flex-1 rounded-full bg-[#E25238]" />
          <span className="h-1.5 flex-1 rounded-full bg-[#E5E7EB]" />
          <span className="h-1.5 flex-1 rounded-full bg-[#E5E7EB]" />
        </div>

        <p className="mb-2 text-sm font-semibold text-gray-500">
          Step 1 of 3
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-[#172033] sm:text-4xl">
          Participant Information
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#667085] sm:text-base">
          Please provide your details before starting the manufacturing
          self-assessment. All fields marked with an asterisk are required.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_8px_35px_rgba(20,32,55,0.04)] sm:p-8 lg:p-10">
        <div className="mb-8 flex items-center gap-3 border-b border-[#EDF0F4] pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E25238]/10 text-[#E25238]">
            <UserRound size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-[#172033]">
              Your Information
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Tell us a little about yourself and your organisation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Name <span className="text-[#E25238]">*</span>
            </label>
            <input
              type="text"
              value={participant.name}
              onChange={(e) => onChange("name", e.target.value)}
              placeholder="Enter your full name"
              className={inputClass}
              autoComplete="name"
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Function <span className="text-[#E25238]">*</span>
            </label>
            <details className="group relative">
              <summary
                className={`${inputClass} flex cursor-pointer list-none items-center justify-between gap-2 ${
                  participant.function ? "text-[#172033]" : "text-gray-400"
                }`}
              >
                <span className="truncate">
                  {participant.function || "Select up to 3 functions"}
                </span>
                <span className="text-xs text-gray-400">▾</span>
              </summary>
              <div className="absolute left-0 right-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
                {[...functionOptions, "Other"].map((option, index) => {
                  const selectedList = String(participant.function || "")
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const knownSet = new Set(functionOptions);
                  const customValue =
                    selectedList.find((s) => !knownSet.has(s) && s !== "Other") || "";
                  const isOther = option === "Other";
                  const isChecked = isOther
                    ? selectedList.includes("Other") || Boolean(customValue)
                    : selectedList.includes(option);

                  const toggleOption = (event) => {
                    let next = [...selectedList];
                    if (!isChecked && selectedList.length >= 3) {
                      return;
                    }
                    if (isOther) {
                      if (isChecked) {
                        next = next.filter((s) => knownSet.has(s));
                      } else if (!next.includes("Other")) {
                        next.push("Other");
                      }
                    } else {
                      if (isChecked) {
                        next = next.filter((s) => s !== option);
                      } else {
                        next.push(option);
                      }
                    }
                    onChange("function", next.join(", "));
                    if (next.length >= 3) {
                      event.currentTarget.closest("details")?.removeAttribute("open");
                    }
                  };

                  return (
                    <label
                      key={`${option}-${index}`}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-[#172033] hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={!isChecked && selectedList.length >= 3}
                        onChange={(e) => toggleOption(e)}
                        className="h-4 w-4 rounded border-gray-300 accent-[#E25238] disabled:opacity-40"
                      />
                      <span>{isOther ? "Other (User Defined)" : option}</span>
                    </label>
                  );
                })}
              </div>
            </details>

            {(() => {
              const selectedList = String(participant.function || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              const knownSet = new Set(functionOptions);
              const hasOther =
                selectedList.includes("Other") ||
                selectedList.some((s) => !knownSet.has(s));
              if (!hasOther) return null;
              const customVal =
                selectedList.find((s) => !knownSet.has(s) && s !== "Other") || "";

              return (
                <input
                  type="text"
                  value={customVal}
                  onChange={(e) => {
                    const typed = e.target.value;
                    const knownSelected = selectedList.filter((s) => knownSet.has(s));
                    const next = typed.trim()
                      ? [...knownSelected, typed]
                      : [...knownSelected, "Other"];
                    onChange("function", next.join(", "));
                  }}
                  placeholder="Please specify your function"
                  className={`${inputClass} mt-2`}
                  required
                />
              );
            })()}
          </div>

          <div>
            <label className={labelClass}>
              Company <span className="text-[#E25238]">*</span>
            </label>
            <input
              type="text"
              value={participant.company}
              onChange={(e) => onChange("company", e.target.value)}
              placeholder="Enter your company name"
              className={inputClass}
              autoComplete="organization"
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Email Address <span className="text-[#E25238]">*</span>
            </label>
            <input
              type="email"
              value={participant.email}
              onChange={(e) => onChange("email", e.target.value)}
              placeholder="name@company.com"
              className={inputClass}
              autoComplete="email"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Mobile Number <span className="text-[#E25238]">*</span>
            </label>

            <div className="mt-2 flex gap-2">
              <select
                value={participant.countryCode}
                onChange={(e) => onChange("countryCode", e.target.value)}
                className="w-[112px] shrink-0 rounded-lg border border-[#DDE1E8] bg-white px-3 py-3.5 text-sm text-[#172033] outline-none focus:border-[#E25238] focus:ring-2 focus:ring-[#E25238]/10 sm:w-[135px]"
                aria-label="Country calling code"
              >
                <option value="+91">IN +91</option>
                <option value="+1">US +1</option>
                <option value="+44">UK +44</option>
                <option value="+971">UAE +971</option>
                <option value="+65">SG +65</option>
                <option value="+61">AU +61</option>
                <option value="+49">DE +49</option>
                <option value="+33">FR +33</option>
                <option value="+81">JP +81</option>
              </select>

              <input
                type="tel"
                inputMode="numeric"
                value={participant.mobile}
                onChange={(e) =>
                  onChange(
                    "mobile",
                    e.target.value.replace(/\D/g, "").slice(0, 15)
                  )
                }
                placeholder="Enter mobile number"
                className={`${inputClass} mt-0 min-w-0`}
                autoComplete="tel-national"
                required
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Website <span className="font-normal text-gray-400">(Optional)</span>
            </label>
            <input
              type="text"
              value={participant.website}
              onChange={(e) => onChange("website", e.target.value)}
              placeholder="www.company.com"
              className={inputClass}
              autoComplete="url"
            />
          </div>
        </div>

        <FormPrivacyConsent
          id="self-assessment-privacy-consent"
          checked={privacyConsent}
          onChange={onPrivacyConsentChange}
          purpose="to evaluate your self-assessment and share your results"
          className="mt-6"
        />

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-9 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#EDF0F4] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            <span className="text-[#E25238]">*</span> Required fields
          </p>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#E25238] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#C9442D] focus:outline-none focus:ring-4 focus:ring-[#E25238]/20"
          >
            Continue to Assessment
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelfAssessmentStepOne;
