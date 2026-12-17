"use client";
import React, { useEffect, useState } from "react";
import ViewSampleButton from "./common/ViewSampleButton";
import { getContentSectionDefault } from "@/server/data/contentSectionDefaults";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

const PAGE_KEY = "aims-objectives";
const SECTION_KEY = "blended-learning";

// Content is managed from Admin > About Us Section > Blended Learning CMS.
const BlendedLearning = () => {
  const [section, setSection] = useState(() =>
    getContentSectionDefault(PAGE_KEY, SECTION_KEY)
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/content-sections/${PAGE_KEY}/${SECTION_KEY}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((result) => {
        if (result?.data) setSection(result.data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.warn("Blended learning: using fallback content.", err);
        }
      });
    return () => controller.abort();
  }, []);

  if (!section || !section.isActive) return null;

  const {
    heading,
    paragraphs = [],
    bullets = [],
    closingParagraphs = [],
    showButton,
    buttonUrl,
    buttonLabel,
  } = section;

  return (
    <section className="w-full bg-white px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl">
            {heading}
          </h2>

          {showButton && buttonUrl && (
            <ViewSampleButton href={buttonUrl} label={buttonLabel || "View Sample"} />
          )}
        </div>

        {/* Content */}
        <div className="space-y-4 text-[13px] leading-[1.65] text-[#273246] sm:text-sm sm:leading-[1.7]">
          {paragraphs.map((text, index) => (
            <p key={`p-${index}`}>{text}</p>
          ))}

          {bullets.length > 0 && (
            <ul className="list-disc space-y-3 pl-5 marker:text-[#172033] sm:pl-6">
              {bullets.map((text, index) => (
                <li key={`b-${index}`}>{text}</li>
              ))}
            </ul>
          )}

          {closingParagraphs.map((text, index) => (
            <p key={`c-${index}`}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlendedLearning;
