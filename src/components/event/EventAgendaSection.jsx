"use client";
import React from "react";
import OptimizedImage from "@/components/common/OptimizedImage";

const defaultAgenda = [
  {
    id: 1,
    title: "Making legacy machines smart and connected",
    link: "#",
  },
  {
    id: 2,
    title: "Smart Engineering using digital modeling and simulation",
    link: "#",
  },
  {
    id: 3,
    title: "Understanding use cases of ML and AI in manufacturing",
    link: "#",
  },
  {
    id: 4,
    title: "Process maturity and data-based decision-making",
    link: "#",
  },
  {
    id: 5,
    title: "Skilling for emerging job roles",
    link: "#",
  },
  {
    id: 6,
    title:
      "Tour of Smart Manufacturing Centre of Excellence labs and workshop",
    link: "#",
  },
];

export default function EventAgendaSection({
  eyebrow = "",
  title = "Workshop Agenda",
  description = "",
  image = "/images/events/workshop-agenda.jpg",
  imageAlt = "Workshop participants",
  agenda = defaultAgenda,
  className = "",
}) {
  const visibleAgenda = (Array.isArray(agenda) ? agenda : []).filter((item) => {
    if (!item) return false;
    const link = typeof item.link === "string" ? item.link.trim() : "";
    return Boolean(
      item.title?.trim() ||
        item.description?.trim() ||
        item.time?.trim() ||
        (link && link !== "#"),
    );
  });

  const hasImage = Boolean(typeof image === "string" ? image.trim() : image);

  return (
    <section
      className={`w-full bg-white px-5 py-9 sm:px-8 sm:py-11 lg:px-12 lg:py-12 ${className}`}
    >
      <div
        className={`mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start gap-8 ${
          hasImage ? "sm:grid-cols-2 sm:gap-4 lg:gap-5" : ""
        }`}
      >
        {/* LEFT IMAGE */}
        {hasImage && (
          <div className="relative w-full max-w-[550px]">
            {/* Coral offset border */}
            <div className="absolute -bottom-[5px] -left-[5px] h-full w-full rounded-[4px] bg-[#F07869]" />

            <div className="relative aspect-[1.35/1] w-full overflow-hidden rounded-[4px] bg-[#F1F1F1]">
              <OptimizedImage
                src={image}
                alt={imageAlt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* RIGHT CONTENT */}
        <div className={`min-w-0 ${hasImage ? "sm:pl-1 lg:pl-2" : ""}`}>
          {eyebrow?.trim() && (
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#E25238]">
              {eyebrow}
            </p>
          )}

          {title?.trim() && (
            <h2 className="mb-3 text-[16px] font-semibold leading-[1.3] text-[#263247] sm:text-[24px] lg:text-[32px]">
              {title}
            </h2>
          )}

          {description?.trim() && (
            <p className="mb-5 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {description}
            </p>
          )}

          {visibleAgenda.length > 0 && (
            <ol className="list-decimal space-y-2.5 pl-[18px]">
              {visibleAgenda.map((item, index) => {
                const trimmedLink =
                  typeof item.link === "string" ? item.link.trim() : "";
                const hasLink = Boolean(trimmedLink && trimmedLink !== "#");
                const trimmedTime =
                  typeof item.time === "string" ? item.time.trim() : "";
                const trimmedTitle =
                  typeof item.title === "string" ? item.title.trim() : "";
                const trimmedDescription =
                  typeof item.description === "string"
                    ? item.description.trim()
                    : "";

                const primaryText =
                  trimmedTitle || trimmedDescription || trimmedTime || trimmedLink;
                const secondaryDescription =
                  trimmedTitle && trimmedDescription ? trimmedDescription : "";

                return (
                  <li
                    key={item.id ?? item._id ?? index}
                    className={`pl-1 text-[16px] font-semibold leading-[1.6] marker:text-[16px] ${
                      hasLink
                        ? "text-[#0875E8] marker:text-[#0875E8]"
                        : "text-[#263247] marker:text-[#263247]"
                    }`}
                  >
                    {trimmedTime && primaryText !== trimmedTime && (
                      <span className="mr-2 text-xs font-semibold uppercase tracking-wide text-[#E25238]">
                        {trimmedTime}
                      </span>
                    )}

                    {hasLink ? (
                      <a
                        href={trimmedLink}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        className="cursor-pointer break-words text-[#0875E8] underline decoration-[#0875E8] underline-offset-[2px] transition-colors hover:text-[#E87565]"
                      >
                        {primaryText}
                      </a>
                    ) : (
                      <span className="break-words text-[#263247]">{primaryText}</span>
                    )}

                    {secondaryDescription && (
                      <p className="mt-0.5 whitespace-pre-line break-words text-sm font-normal leading-relaxed text-slate-600">
                        {secondaryDescription}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
