"use client";

import { useEffect, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { DEFAULT_FAQS } from "@/server/data/faqDefaults";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

const FALLBACK_FAQS = DEFAULT_FAQS.map(({ id, question, answer }) => ({
  id: String(id),
  question,
  answer,
}));

// One FAQ list for the whole website, managed from Admin > FAQs CMS.
// Used on /membership, /service-providers and /technology-providers.
export default function FAQSections() {
  const [faqs, setFaqs] = useState(null);
  // First FAQ is open initially
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/faqs`, { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((result) => {
        const list = (result?.data || []).map((faq) => ({
          id: faq._id,
          question: faq.question,
          answer: faq.answer,
        }));
        setFaqs(list);
        setOpenId(list[0]?.id ?? null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.warn("FAQs: using fallback content.", err);
        setFaqs(FALLBACK_FAQS);
        setOpenId(FALLBACK_FAQS[0]?.id ?? null);
      });
    return () => controller.abort();
  }, []);

  // FAQs load after the page, so the browser cannot jump to #faqs on its own.
  // Scroll once they are on screen (e.g. from the Contact Us "Here" link).
  useEffect(() => {
    if (!faqs?.length || window.location.hash !== "#faqs") return;
    const frame = requestAnimationFrame(() =>
      document.getElementById("faqs")?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
    return () => cancelAnimationFrame(frame);
  }, [faqs]);

  const toggleFAQ = (id) => {
    setOpenId((currentId) => (currentId === id ? null : id));
  };

  // Hide the section while loading and when the admin has no active FAQs
  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      id="faqs"
      className="relative w-full scroll-mt-24 overflow-hidden bg-transparent"
    >
      {/* =====================================================
          BACKGROUND GRID
      ====================================================== */}

      <div
        className="pointer-events-none absolute right-0 top-0 h-[420px] w-[42%] opacity-60 [background-image:linear-gradient(rgba(20,20,20,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,0.07)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)]
        "
      />

      {/* =====================================================
          CONTAINER
      ====================================================== */}

      <div
        className="relative z-10 mx-auto w-full max-w-[1400px] px-5 py-14 sm:px-8 sm:py-16 md:py-20 lg:py-24"
      >
        {/* =================================================
            HEADER
        ================================================== */}

        <div className="mb-8 sm:mb-10 md:mb-12">
          {/* FAQ label */}

          <div
            className="mb-2 flex items-center gap-1.5 text-[10px] font-medium tracking-[0.02em] text-[#F06B5E] sm:text-[11px]"
          >
            <span className="text-[12px]">•</span>

            <span className="text-[24px]">FAQ</span>
          </div>

          {/* Heading */}

          <h2
            className="text-[34px] font-medium leading-[1] tracking-[-0.045em] text-[#17202B] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[50px]"
          >
            Questions.
          </h2>
        </div>

        {/* =================================================
            FAQ LIST
        ================================================== */}

        <div className="w-full">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;

            return (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={isOpen}
                onToggle={() => toggleFAQ(faq.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}


/* =========================================================
   FAQ ITEM
========================================================= */

function FAQItem({ faq, isOpen, onToggle }) {
  return (
    <div
      className="
        border-b
        border-[#D9D9D9]
      "
    >
      {/* =================================================
          QUESTION BUTTON
      ================================================== */}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`faq-answer-${faq.id}`}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left sm:py-6 md:py-6 lg:py-7 xl:py-7"
      >
        {/* Question */}

        <span
          className={`max-w-[calc(100%-45px)] text-[16px] font-medium leading-[1.4] tracking-[-0.01em] transition-colors duration-300 sm:text-[16px] md:text-[20px] lg:text-[20px]

            ${
              isOpen
                ? "text-[#17202B]"
                : "text-[#17202B]"
            }
          `}
        >
          {faq.question}
        </span>

        {/* =================================================
            ICON
        ================================================== */}

        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center transition-transform duration-300 ease-out sm:h-8 sm:w-8`}
        >
          {isOpen ? (
            <Minus
              size={18}
              strokeWidth={1.6}
              className="
                text-[#F06B5E]
                transition-all
                duration-300
              "
            />
          ) : (
            <Plus
              size={18}
              strokeWidth={1.6}
              className="
                text-[#F06B5E]
                transition-all
                duration-300
              "
            />
          )}
        </span>
      </button>

      {/* =================================================
          ANSWER
      ================================================== */}

      <div
        id={`faq-answer-${faq.id}`}
        className={`
          grid
          transition-[grid-template-rows]
          duration-500
          ease-[cubic-bezier(0.22,1,0.36,1)]

          ${
            isOpen
              ? "grid-rows-[1fr]"
              : "grid-rows-[0fr]"
          }
        `}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className="
              max-w-[900px]
              pb-5
              pr-10

              sm:pb-6

              md:pb-6

              lg:pb-7
            "
          >
            <p
              className="
                text-[16px]
                font-normal
                leading-[1.45]
                tracking-[-0.005em]
                text-[#17202B]/90

                sm:text-[16px]

                md:text-[16px]

                lg:text-[16px]
              "
            >
              {faq.answer}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}