"use client";
import React, { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getFeaturedHighlights } from "../services/api";
import Link from "next/link";
import OptimizedImage from "@/components/common/OptimizedImage";

const arrowClass = "grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-[#172033] transition hover:border-[#E25238] hover:bg-[#E25238] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172033]";

function CompanySlider({ companies, label }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = companies.length;
  if (!count) return null;
  const index = activeIndex % count;
  const company = companies[index];
  const move = (direction) => setActiveIndex((current) => (current + direction + count) % count);

  return (
    <article aria-label={label} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Clean image area with dark blue card background, no overlay or text */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#172033]">
        <OptimizedImage
          src={company.bannerUrl}
          alt={company.name || "Sponsored company"}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      </div>

      {/* Content and controls placed strictly below the image */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1" aria-live="polite">
            <h3 className="text-base font-semibold text-[#172033]">{company.name}</h3>
            {company.description && (
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{company.description}</p>
            )}
          </div>
          {company.linkUrl && (
            <Link
              href={company.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#C9452E] hover:underline"
            >
              Know More <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>

        {count > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto">
              {companies.map((item, dotIndex) => (
                <button
                  key={item._id}
                  type="button"
                  aria-label={`Show ${item.name}`}
                  aria-pressed={index === dotIndex}
                  onClick={() => setActiveIndex(dotIndex)}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-[#172033]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 rounded-full transition-all ${
                      index === dotIndex ? "w-5 bg-[#E25238]" : "w-2 bg-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" className={arrowClass} onClick={() => move(-1)} aria-label="Previous company">
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <button type="button" className={arrowClass} onClick={() => move(1)} aria-label="Next company">
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function FeaturedCompanyHighlights() {
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    getFeaturedHighlights({ signal: controller.signal }).then(setCompanies).catch((error) => {
      if (!controller.signal.aborted) console.error("Sponsored highlights:", error.message);
    });
    return () => controller.abort();
  }, []);

  const left = companies.filter((company) => company.lane === "left");
  const right = companies.filter((company) => company.lane === "right");
  if (!companies.length) return null;

  return (
    <section className="bg-white px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[#E25238]" aria-hidden="true" />
          <h2 className="text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl">Sponsored Highlights</h2>
        </div>
        <div className={`grid gap-5 ${left.length && right.length ? "md:grid-cols-2" : "mx-auto max-w-lg"}`}>
          <CompanySlider companies={left} label="Sponsored companies, left slider" />
          <CompanySlider companies={right} label="Sponsored companies, right slider" />
        </div>
      </div>
    </section>
  );
}
