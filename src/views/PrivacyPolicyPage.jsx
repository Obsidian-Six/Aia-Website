"use client";
import React from "react";
import Link from "next/link";
import { ShieldCheck, Mail, Phone, ArrowRight } from "lucide-react";

const LAST_UPDATED = "December 2026";

const policySections = [
  {
    id: "overview",
    title: "1. Overview",
    paragraphs: [
      "Automation Industry Association (\"AIA\", \"we\", \"our\", or \"us\") is committed to protecting the privacy and personal information of our members, event attendees, industry readers, students, and website visitors.",
      "This Privacy Policy explains how we collect, use, store, and safeguard information when you browse our website, submit enquiry or membership forms, participate in self-assessments, or access protected publications and event resources.",
    ],
  },
  {
    id: "information-collected",
    title: "2. Information We Collect",
    paragraphs: [
      "We collect information that you voluntarily provide when interacting with AIA services and forms, as well as limited technical information necessary to keep the platform secure and reliable.",
    ],
    bullets: [
      {
        label: "Enquiry & Membership Forms:",
        text: "Name, organization name, designation, email address, phone number, GSTIN (where applicable), and message details submitted via Contact Us, Membership, Campus Connect, Talent Connect, Samarth Community, and general enquiry forms.",
      },
      {
        label: "Protected Resource & Brochure Downloads:",
        text: "Name, phone number, email address, and enquiry message submitted to access event brochures, post-event session presentations, gallery documents, or sample resources.",
      },
      {
        label: "Industry Insights & Self-Assessments:",
        text: "Reader registration details, article feedback comments, and responses submitted through the Manufacturers Self-Assessment tool.",
      },
      {
        label: "Technical & Log Information:",
        text: "IP address, browser type, device information, and request timestamps processed automatically for security, rate-limiting, and performance diagnostics.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    paragraphs: [
      "AIA uses collected information strictly to deliver association services, respond to requests, and manage events and member programs:",
    ],
    bullets: [
      {
        label: "Responding to Requests:",
        text: "Contacting you regarding membership applications, event participation, collaborations, and support enquiries.",
      },
      {
        label: "Document & Resource Access:",
        text: "Verifying access eligibility and delivering requested brochures, post-event PDFs/presentations, and gated articles.",
      },
      {
        label: "Internal Operations & Reporting:",
        text: "Recording submissions in AIA administrative dashboards and synchronized spreadsheets, and sending transactional confirmation emails.",
      },
      {
        label: "Platform Integrity:",
        text: "Preventing abuse, unauthorized access, and automated spam submissions across public endpoints.",
      },
    ],
  },
  {
    id: "cookies-storage",
    title: "4. Cookies & Session Tokens",
    paragraphs: [
      "Our website uses strictly functional cookies and browser storage tokens rather than third-party advertising trackers:",
    ],
    bullets: [
      {
        label: "Download & Reader Access Cookies:",
        text: "HTTP-only security cookies (such as brochure, event resource, and article access tokens) remember that you have already completed an access form so you do not need to re-enter your details on every download.",
      },
      {
        label: "Administrative Authentication:",
        text: "Authorized AIA administrators use secure session tokens solely to manage website content inside the CMS.",
      },
    ],
  },
  {
    id: "data-sharing",
    title: "5. Data Sharing & Third-Party Services",
    paragraphs: [
      "AIA does not sell, rent, or trade your personal information to third parties.",
      "To operate this website and deliver requested documents, data may be processed by trusted infrastructure providers under appropriate security controls — including cloud database hosting, media and document storage, email delivery services, spreadsheet synchronization, and serverless web hosting.",
      "Our site also contains links to external websites (such as YouTube video recordings, LinkedIn posts, and member company portals). Once you leave our website, those third-party sites are governed by their own privacy policies.",
    ],
  },
  {
    id: "security-retention",
    title: "6. Data Security & Retention",
    paragraphs: [
      "We apply technical and organizational safeguards including HTTPS encryption in transit, signed HTTP-only access tokens, role-restricted administrative APIs, and authenticated storage for gated event documents.",
      "We retain submitted enquiry, assessment, and membership records only for as long as needed to fulfill the purpose for which they were collected or to comply with association and legal requirements.",
    ],
  },
  {
    id: "your-rights",
    title: "7. Your Rights & Choices",
    paragraphs: [
      "You may contact AIA at any time to request access to the personal information you have submitted, ask us to correct inaccurate details, or request deletion of your enquiry records (subject to applicable legal or administrative obligations).",
      "You can also clear or block cookies through your browser settings; however, blocking functional access cookies may require re-submitting a download form when accessing protected event documents or brochures.",
    ],
  },
  {
    id: "policy-updates",
    title: "8. Changes to This Policy",
    paragraphs: [
      "AIA may update this Privacy Policy periodically to reflect changes in our website features, services, or legal obligations. Any updates will be posted on this page with a revised update date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] font-sans text-[#1E293B]">
      {/* Dark Navy Hero Header */}
      <section className="relative overflow-hidden bg-[#0B131E] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(104,160,211,0.28)_0%,transparent_52%),linear-gradient(120deg,#0B131E_0%,#172A42_55%,#20466C_100%)]" />

        <div className="relative mx-auto max-w-[1240px] px-6 pb-14 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/90">
            <ShieldCheck size={15} className="text-[#E25238]" aria-hidden="true" />
            Legal & Data Protection
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            How Automation Industry Association (AIA) collects, protects, and uses
            information across our public portal, events, publications, and member
            services.
          </p>

          <p className="mt-4 text-xs font-medium uppercase tracking-wider text-white/65">
            Last Updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Policy Content + Quick Navigation */}
      <section className="mx-auto max-w-[1240px] px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[270px_1fr] lg:items-start">
          {/* Sidebar Table of Contents */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#263247]">
              On This Page
            </h2>
            <div
              className="mb-4 mt-2 h-1 w-10 rounded-full bg-[#E25238]"
              aria-hidden="true"
            />
            <nav aria-label="Privacy policy sections">
              <ul className="space-y-2.5 text-sm">
                {policySections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-md px-2 py-1 text-slate-600 transition-colors hover:bg-[#FFF1EE] hover:text-[#C9452E]"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact-privacy"
                    className="block rounded-md px-2 py-1 text-slate-600 transition-colors hover:bg-[#FFF1EE] hover:text-[#C9452E]"
                  >
                    9. Contact Us
                  </a>
                </li>
              </ul>
            </nav>
          </aside>

          {/* Main Policy Sections */}
          <div className="space-y-6">
            {policySections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <h2 className="text-xl font-semibold text-[#263247] sm:text-2xl">
                  {section.title}
                </h2>
                <div
                  className="mb-4 mt-2 h-1 w-10 rounded-full bg-[#E25238]"
                  aria-hidden="true"
                />

                <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {section.bullets && (
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {section.bullets.map((item) => (
                      <li key={item.label} className="flex gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E25238]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-semibold text-[#1E293B]">
                            {item.label}{" "}
                          </strong>
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            {/* Contact CTA Card */}
            <article
              id="contact-privacy"
              className="scroll-mt-24 rounded-2xl border border-[#20466C]/15 bg-[#20466C] p-6 text-white shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-semibold sm:text-2xl">
                9. Questions or Privacy Requests
              </h2>
              <div
                className="mb-4 mt-2 h-1 w-10 rounded-full bg-[#E25238]"
                aria-hidden="true"
              />
              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-[15px]">
                If you have questions about this Privacy Policy or would like to
                update or remove information you have shared with AIA, please
                reach out to us directly.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
                <a
                  href="mailto:director@aia-india.org"
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 font-medium text-white transition hover:bg-white/20"
                >
                  <Mail size={16} aria-hidden="true" />
                  director@aia-india.org
                </a>
                <a
                  href="tel:+9101141659981"
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 font-medium text-white transition hover:bg-white/20"
                >
                  <Phone size={16} aria-hidden="true" />
                  +91 011-41659981
                </a>
                <Link
                  href="/contact-us"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E25238] px-4 py-2.5 font-semibold text-white transition hover:bg-[#C9452E]"
                >
                  Connect with AIA
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
