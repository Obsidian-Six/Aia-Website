"use client";
import { useEffect, useRef, useState } from "react";
import OptimizedImage from "@/components/common/OptimizedImage";
// export default function SliderContentCard({
//   image,
//   imageAlt,
//   title,
//   description,
//   link,
//   linkText = "Read More",
// }) {
//   return (
//     <article className="group flex h-full min-h-[315px] w-full flex-col overflow-hidden rounded-[5px] sm:min-h-[350px] lg:min-h-[420px] xl:min-h-[450px]">
//       <div className="shrink-0 overflow-hidden">
//         {image ? (
//           <img
//             src={image}
//             alt={imageAlt || title || "Card image"}
//             loading="lazy"
//             decoding="async"
//             draggable="false"
//             className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
//           />
//         ) : (
//           <div className="flex h-full items-center justify-center text-xs text-black/40">
//             No image available
//           </div>
//         )}
//       </div>

//       <div className="flex flex-1 flex-col px-5 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5 lg:px-7 lg:pb-7 lg:pt-6 xl:px-8">
//         <h3 className="text-xl font-semibold leading-tight tracking-tight text-[#17202B] sm:text-[22px] lg:text-2xl">
//           {title}
//         </h3>

//         {description && (
//           <p className="mt-4 max-w-[390px] text-sm leading-relaxed text-[#17202B] sm:mt-5 sm:text-[13px] lg:mt-6">
//             {description}
//           </p>
//         )}

//         {link && (
//           <a
//             href={link}
//             className="mt-auto w-fit pt-5 text-[11px] font-medium text-[#E96F62] underline underline-offset-2 transition-opacity hover:opacity-60"
//           >
//             {linkText}
//           </a>
//         )}
//       </div>
//     </article>
//   );
// }




export default function SliderContentCard({
  image,
  imageAlt,
  title,
  designation,
  description,
  link,
  linkText = "Read More",
}) {
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const descRef = useRef(null);

  const hasTitle =
    typeof title === "string" && title.trim().length > 0;

  const hasDesignation =
    typeof designation === "string" &&
    designation.trim().length > 0;

  const hasDescription =
    typeof description === "string" &&
    description.trim().length > 0;

  const hasLink =
    typeof link === "string" && link.trim().length > 0;

  const hasTextContent =
    hasTitle || hasDesignation || hasDescription || hasLink;

  const imageAspectClass =
    hasTitle || hasDescription ? "aspect-square" : "aspect-[16/9]";

  useEffect(() => {
    setExpanded(false);
  }, [description]);

  useEffect(() => {
    if (!hasDescription || expanded) return;
    const el = descRef.current;
    if (!el) {
      setIsTruncated(false);
      return;
    }

    const checkOverflow = () => {
      setIsTruncated(el.scrollHeight > el.clientHeight + 1);
    };

    checkOverflow();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(checkOverflow);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [description, hasDescription, expanded]);

  return (
    <article className="group h-full w-full overflow-hidden">
      {/* Image */}
      {image ? (
        <div className={`${imageAspectClass} w-full overflow-hidden rounded-[5px]`}>
          <OptimizedImage
            src={image}
            alt={imageAlt || title || "Card image"}
            loading="lazy"
            decoding="async"
            draggable="false"
            className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className={`flex ${imageAspectClass} w-full items-center justify-center rounded-[5px] bg-gray-100 text-xs text-black/40`}>
          No image available
        </div>
      )}

      {/* Text content */}
      {hasTextContent && (
        <div className="flex flex-col px-4 pb-5 pt-4 sm:px-4 sm:pb-6 sm:pt-5 lg:px-4 lg:pb-7 lg:pt-6 xl:px-4">
          {hasTitle && (
            <h3 className="line-clamp-2 text-xl font-semibold leading-tight tracking-tight text-[#17202B] md:text-[18px] lg:text-[18px]">
              {title}
            </h3>
          )}

          {/* Designation */}
          {hasDesignation && (
            <span className="mt-2 text-xs italic leading-tight text-[#17202B]/70">
              {designation}
            </span>
          )}

          {hasDescription && (
            <div className="mt-2 sm:mt-3 lg:mt-2">
              <p
                ref={descRef}
                className={`whitespace-pre-line max-w-full text-sm leading-relaxed text-[#17202B] sm:text-[13px] ${
                  expanded ? "" : "line-clamp-6"
                }`}
              >
                {description}
              </p>
              {(isTruncated || expanded) && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-1 inline-flex items-center text-xs font-semibold text-[#E96F62] transition-colors hover:text-[#C9452E] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E25238]"
                >
                  {expanded ? "Read less" : "...read more"}
                </button>
              )}
            </div>
          )}

          {hasLink && (
            <a
              href={link}
              className="mt-auto w-fit pt-5 text-[13px] font-medium text-[#E96F62] underline underline-offset-2 transition-opacity hover:opacity-60"
            >
              {linkText}
            </a>
          )}
        </div>
      )}
    </article>
  );
}