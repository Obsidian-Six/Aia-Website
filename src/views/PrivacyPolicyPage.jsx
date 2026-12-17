"use client";
import React from "react";
import Link from "next/link";
import { ShieldCheck, Mail, Phone, ArrowRight } from "lucide-react";

const LAST_UPDATED = "December 2026";

const policySections = [
  {
    id: "introduction",
    title: "1. Introduction",
    paragraphs: [
      'The Automation Industry Association ("AIA", "we", "us") respects your privacy and handles personal information responsibly. This Policy explains what we collect through our website, forms and online activities, why we collect it, how we use and share it, and your choices. It applies to website visitors, people who contact us, member organisations and their representatives, event participants, speakers, office bearers, experts, and people who submit forms or download publications. A specific notice on a form or event registration page applies alongside it.',
      "AIA's legal and trade name is Automation Industry Association, with its principal place of business at B-1, Panchsheel Enclave, New Delhi 110017. This Policy is written for AIA's activities in India and is governed by Indian law (Section 10).",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information we collect",
    paragraphs: [
      "What we collect depends on how you interact with AIA; we do not collect every category from every visitor. The website currently includes the Connect with AIA form, contact and enquiry forms, event registration forms, newsletter subscription forms, and forms used to request or download publications, brochures and other resources. The information requested depends on the purpose of each form and may include contact, professional and organisation details, together with any other information voluntarily submitted. AIA uses this information to respond to enquiries, manage registrations, provide requested resources and communicate association updates.",
      "Information you provide directly:",
    ],
    bullets: [
      { label: "Contact and identity details:", text: "name, email, telephone, designation, job title, organisation, and the contents of any message or enquiry." },
      { label: "Organisation and membership details:", text: "company name, address, website, industry or category, technology and service streams, business activities and other membership or member-profile form information." },
      { label: "Professional profile information:", text: "biographies, expertise, roles, photographs, nominations, committee or council positions, and details of current or former office bearers, speakers, experts or representatives." },
      { label: "Event and download information:", text: "registrations, attendance, speaker details, dietary or accessibility requests (if asked), event communications, and the fields requested before you access a brochure, report, presentation or publication." },
      { label: "Anything else:", text: "you voluntarily submit through a form, email, survey or other online interaction." },
    ],
    extraParagraphs: [
      "Collected automatically. When you visit the website we may collect your IP address, browser and device type, operating system, approximate location from network information, pages viewed, referring pages, date and time, clicks, scrolling, and diagnostic or performance data, using cookies and similar technologies. What is collected depends on your browser settings, the website's technologies and your cookie choices.",
      "From other sources. AIA may receive professional or organisational information from member organisations, authorised representatives, event organisers, nominations or public professional sources, where relevant to association activities. Where practical, we verify it before publishing it.",
    ],
  },
  {
    id: "public-profiles",
    title: "3. Public profiles and event photographs",
    paragraphs: [
      "AIA may publish information about member organisations and nominated individuals in its member directory, leadership pages, council or committee listings, event pages, speaker profiles and publications. A profile may include an organisation's name, business description, category, location, website and logo, and the name, designation, role, photograph, biography or professional contact details of a nominated representative, expert, speaker, office bearer or president. AIA publishes only information that has been authorised, after confirmation or approval from the relevant organisation or individual. Public information can be seen by anyone and may be copied, indexed by search engines or shared; AIA cannot control independent copies or cached versions.",
      "If a profile is inaccurate, outdated or should no longer be shown, contact us (Section 10). We will review the request and, where appropriate, correct or remove it, subject to legal and record-keeping requirements.",
      "Event photographs and recordings. AIA may photograph or record audio or video at its events and publish them on the website, social media and in publications to report on and promote its activities. AIA provides on-site notification at events regarding photography and recordings. If you do not wish to appear in published event media, or want an image removed, contact us (Section 10).",
    ],
  },
  {
    id: "how-we-use",
    title: "4. How we use information",
    paragraphs: ["AIA uses personal information:"],
    bullets: [
      { label: "", text: "To respond to enquiries, requests and feedback." },
      { label: "", text: "To assess and administer membership applications, which AIA handles through its own process outside the website (Section 6), and to maintain member records and approved directory entries and profiles." },
      { label: "", text: "To organise conferences, seminars, workshops, training, webinars and meetings, and to send event details, confirmations, changes and follow-up material." },
      { label: "", text: "To send newsletters, invitations and association updates to people who have subscribed or where the law permits. Visitors can subscribe through the newsletter subscription form on the website by submitting their email address. Subscribers may unsubscribe from future communications by contacting AIA directly and requesting removal from the mailing list (Section 8)." },
      { label: "", text: "To provide the publications, brochures, reports and other resources you request." },
      { label: "", text: "To operate, secure and improve the website, forms, content, accessibility and user experience, including through analytics and behavioural analysis." },
      { label: "", text: "To keep administrative, governance, membership and audit records, comply with law, respond to lawful requests, enforce AIA's rights, and detect or prevent misuse, fraud or security incidents." },
    ],
    extraParagraphs: [
      "AIA will not use personal information for a materially different purpose without appropriate notice and, where required, consent or another valid legal basis.",
    ],
  },
  {
    id: "cookies-analytics",
    title: "5. Cookies, analytics and third-party services",
    paragraphs: [
      "The website uses cookies and similar technologies, set by AIA or third parties, for essential functions, preferences, traffic measurement and performance. The website uses Microsoft Clarity and Google Analytics, and includes or links to Google Maps, YouTube and LinkedIn. These services may collect technical, usage and interaction information as described below and under their respective privacy policies.",
      "Microsoft Clarity. AIA uses Microsoft Clarity, a behavioural analytics service, to understand how visitors use the website and improve its design and usability. Clarity may use cookies to collect pages visited, clicks, mouse movements, scrolling, navigation patterns, device and browser information and interaction events, and may produce heatmaps and session recordings. A session recording redraws the page and visitor interactions rather than recording the visitor on video. AIA configures Clarity to mask information entered into forms and other sensitive content, and this masking has been configured and tested. Microsoft handles Clarity data under its own terms, including the Microsoft Privacy Statement, the Clarity FAQ and its privacy disclosure guidance.",
      "Google Analytics. AIA uses Google Analytics to understand traffic and usage, such as pages viewed, how visitors arrive and how the website performs. It may use cookies or similar technologies and is subject to Google's terms: see the Google Privacy Policy and Google Analytics information.",
      "Google Maps, YouTube and LinkedIn. When their content loads or you interact with it, these services may collect information directly from your browser or device, such as IP address, device or browser details and interaction data. They operate under their own policies and AIA does not control their practices: see the Google Privacy Policy above, YouTube privacy information and the LinkedIn Privacy Policy.",
      "Cookie choices. AIA provides a cookie notice that allows visitors to accept, reject or customise their cookie preferences. Visitors can manage or update their preferences through the website's cookie settings. Non-essential cookies and tracking are activated in accordance with the visitor's selected preferences. Cookie consent preferences are retained for a period of 180 days.",
    ],
  },
  {
    id: "how-we-share",
    title: "6. How we share information",
    paragraphs: ["AIA does not sell personal information as a standalone commercial product. We may share it with:"],
    bullets: [
      { label: "", text: "AIA personnel, office bearers, committees and authorised representatives who need it for association work." },
      { label: "", text: "Service providers (website developers, hosting, IT support, email, event-management and analytics), who are expected to use it only for authorised purposes and keep it confidential and secure." },
      { label: "", text: "Member organisations or event partners, where necessary for a membership, event or programme and disclosed." },
      { label: "", text: "The public, where information is approved for a directory, leadership page, speaker profile, event listing or publication." },
      { label: "", text: "Government authorities, regulators, courts or law-enforcement agencies, where required by law or to establish, exercise or defend legal rights." },
      { label: "", text: "A successor in a restructuring, merger or transfer, with appropriate safeguards." },
    ],
  },
  {
    id: "retention-security",
    title: "7. Data retention and security",
    paragraphs: [
      "Retention. AIA keeps personal information only as long as reasonably necessary for the purposes in this Policy, including membership administration, events, enquiries, approved public profiles, legal and accounting obligations, disputes and AIA's legitimate interests. Periods vary by type of information. When it is no longer needed, AIA takes reasonable steps to delete, anonymise or securely dispose of it, unless the law requires or permits it to be retained. Cookie consent preferences are retained for 180 days.",
      "Security. The AIA website is an informational and association platform and does not provide member login facilities. Website maintenance includes regular software updates and routine technical upkeep. AIA is responsible for handling personal information submitted through the website and for assessing and responding to privacy or security concerns, including notifying affected individuals and the relevant authority where required by applicable law.",
    ],
  },
  {
    id: "your-choices",
    title: "8. Your choices and privacy rights",
    paragraphs: ["Subject to applicable law and AIA's systems, you may contact us to:"],
    bullets: [
      { label: "", text: "Access information you gave AIA or ask how it is used, and correct inaccurate or incomplete information." },
      { label: "", text: "Request deletion where it is no longer needed or the law provides that right." },
      { label: "", text: "Withdraw consent where AIA relies on it. Withdrawal does not affect earlier processing, and AIA may keep information where the law or record-keeping requires." },
      { label: "", text: "Nominate another person to exercise your rights if you die or cannot act, as the law provides." },
      { label: "", text: "Unsubscribe from newsletters or update emails by contacting AIA directly and requesting removal from the mailing list." },
      { label: "", text: "Raise a concern or grievance about how AIA handles personal information." },
    ],
    extraParagraphs: [
      "AIA may verify your identity or authority first, especially for requests about a member organisation or another person's profile, and will respond within the period the law requires. Some requests may be limited by law. You can also manage cookies through the website's cookie settings and your browser.",
    ],
  },
  {
    id: "children-external",
    title: "9. Children and external websites",
    paragraphs: [
      "Children. AIA's website and activities are mainly for businesses, professionals and other adults, and AIA does not knowingly collect children's personal information through its general forms. If we learn that a child's information was collected without authorisation, we will review it and take appropriate steps.",
      "External websites and social media. The website may link to third-party websites and social media pages. Once you follow a link, that site's privacy practices apply and AIA is not responsible for them. AIA may also share member, speaker or event information on its own social media channels, with the relevant approvals.",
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
                    10. Contact, Changes &amp; Applicable Law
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
                    {section.bullets.map((item, idx) => (
                      <li key={item.label || idx} className="flex gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E25238]"
                          aria-hidden="true"
                        />
                        <span>
                          {item.label && (
                            <strong className="font-semibold text-[#1E293B]">
                              {item.label}{" "}
                            </strong>
                          )}
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.extraParagraphs && (
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {section.extraParagraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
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
