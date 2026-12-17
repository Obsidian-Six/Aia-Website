"use client";
import React, { useEffect, useState } from "react";
import { getMembers } from "../services/api";
import MembersCarousel from "./MembersCarousel.jsx";

const SLIDES_PER_VIEW = 5;

// "Our Members" logo carousel fed by the Member CMS (Admin > All Members).
// Only members with a logo are shown; the section hides itself if none exist.
export default function CmsMembersCarousel({ title = "Our Members" }) {
  const [cmsMembers, setCmsMembers] = useState([]);

  useEffect(() => {
    let active = true;
    getMembers({ limit: 100 })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const mapped = list
          .map((item) => ({
            id: item._id || item.slug || item.name,
            name: item.name || item.shortName || "Member",
            logo: item.logo?.url || (typeof item.logo === "string" ? item.logo : ""),
            alt: item.logo?.alt || item.name || "Member logo",
          }))
          .filter((item) => Boolean(item.logo));
        setCmsMembers(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const members = cmsMembers;
  if (members.length === 0) return null;

  return (
    <MembersCarousel
      title={title}
      members={members}
      slidesPerView={SLIDES_PER_VIEW}
      autoplay
      autoplayDelay={3500}
      pauseOnHover
      indicatorCount={Math.max(1, Math.ceil(members.length / SLIDES_PER_VIEW))}
    />
  );
}
