"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import ContactForm from "./ContactForm";
import OptimizedImage from "@/components/common/OptimizedImage";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

const ICONS = { email: Mail, phone: Phone, address: MapPin };

// Shown while the CMS data loads, or if the request fails.
const FALLBACK_DETAILS = [
  {
    _id: "fallback-email",
    type: "email",
    title: "Email",
    description: "Our friendly team is here to help.",
    value: "director@aia-india.org",
  },
  {
    _id: "fallback-phone",
    type: "phone",
    title: "Mobile",
    description: "Mon–Fri from 10am to 5pm.",
    value: "+91 011-41659981",
  },
];

const getHref = ({ type, value }) => {
  if (type === "email") return `mailto:${value}`;
  if (type === "phone") return `tel:${value.replace(/[^\d+]/g, "")}`;
  return null;
};

export default function ContactSection({ onSubmit }) {
  const [contactDetails, setContactDetails] = useState(FALLBACK_DETAILS);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/contact-details`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((result) => {
        if (Array.isArray(result.data)) setContactDetails(result.data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.warn("Contact details: using fallback.", err);
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <section
      id="contact-us"
      className="relative bg-white py-12 font-sans sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">

        {/* Contact Information */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">

          {/* Image */}
          <div className="lg:col-span-5">
            <div className="group h-[280px] overflow-hidden rounded-md bg-gray-100 sm:h-[360px] lg:h-[420px]">
              <OptimizedImage
                src="/contact-us/img_delhi.png"
                alt="India Gate, New Delhi"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-7">
            <div className="mb-7">
              <h2 className="text-2xl font-semibold tracking-tight text-[#202A3A] sm:text-3xl">
                We’d love to hear from you
              </h2>

              <p className="mt-2 text-[12px] leading-relaxed text-gray-500">
                Need something cleared up?{" "}
                <Link
                  href="/membership#faqs"
                  className="font-semibold text-[#E25238] underline underline-offset-2 hover:text-[#C8432B]"
                >
                  Here
                </Link>{" "}
                are our most frequently asked questions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
              {contactDetails.map((item) => {
                const Icon = ICONS[item.type] || MapPin;
                const href = getHref(item);

                return (
                  <div key={item._id}>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-[#D92F1D] text-white">
                      <Icon size={19} strokeWidth={2} />
                    </div>

                    <h3 className="text-sm font-semibold text-[#202A3A]">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-2 break-words text-[12px] font-medium leading-relaxed text-[#D93C2D]">
                      {href ? (
                        <a
                          href={href}
                          className="transition-colors hover:text-[#A92318]"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="whitespace-pre-line">{item.value}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Contact Form Section */}
        <div className="mt-12 sm:mt-14 lg:mt-16">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold tracking-tight text-[#202A3A] sm:text-3xl">
              Contact Form
            </h2>

            <p className="mt-2 text-[12px] text-gray-500">
              We’d love to hear from you. Please fill out this form.
            </p>
          </div>

          <ContactForm onSubmit={onSubmit} />
        </div>
      </div>
    </section>
  );
}
