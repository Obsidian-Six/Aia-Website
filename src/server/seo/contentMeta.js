import { cache } from "react";
import { connectDB } from "@/server/config/db";
import { Article } from "@/server/models/Article";
import { News } from "@/server/models/News";
import { Event } from "@/server/models/Event";
import Member from "@/server/models/Member";

// Server-side lookups for detail pages. Each uses the same visibility rule as
// the public API, so a page that the API would 404 is also a real 404 here.
// `null` means "not found"; `undefined` means the lookup failed (DB down), in
// which case the page renders as before instead of returning a false 404.

// Prefer a real paragraph (not a heading) long enough to describe the page.
const firstBlockText = (blocks = []) => {
  const list = Array.isArray(blocks) ? blocks : [];
  const textOf = (block) => {
    if (typeof block?.text === "string") return block.text.trim();
    if (Array.isArray(block?.paragraphs)) return block.paragraphs.join(" ").trim();
    if (Array.isArray(block?.items)) return block.items.join(". ").trim();
    return "";
  };
  const paragraph = list.find(
    (block) => block?.type !== "heading" && textOf(block).length >= 60
  );
  if (paragraph) return textOf(paragraph);
  const anyText = list.map(textOf).find((text) => text.length >= 20);
  return anyText || "";
};

const safeLookup = async (fn) => {
  try {
    await connectDB();
    return await fn();
  } catch (error) {
    console.error("[seo] content lookup failed:", error.message);
    return undefined;
  }
};

const pickText = (...values) =>
  values.find((value) => typeof value === "string" && value.trim()) || "";

const pickParagraphs = (list) =>
  Array.isArray(list) ? list.filter((p) => typeof p === "string" && p.trim()).join(" ") : "";

const toIso = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const publicationMeta = (doc) => ({
  title: pickText(doc.detailTitle, doc.title, doc.detailHeroTitle),
  description: pickText(
    doc.detailHeroDescription,
    doc.detailSubtitle,
    doc.introduction,
    pickParagraphs(doc.introductionParagraphs),
    firstBlockText(doc.contentBlocks)
  ),
  image: [doc.detailHeroImage, doc.detailCoverImage, doc.image],
  publishedTime: toIso(doc.publishedAt) || toIso(doc.createdAt),
  modifiedTime: toIso(doc.updatedAt),
});

const PUBLICATION_FIELDS =
  "title detailTitle detailHeroTitle detailHeroDescription detailSubtitle introduction introductionParagraphs contentBlocks detailHeroImage detailCoverImage image publishedAt createdAt updatedAt";

export const getArticleMeta = cache((slug) =>
  safeLookup(async () => {
    const doc = await Article.findOne({ slug, isActive: { $ne: false } })
      .select(PUBLICATION_FIELDS)
      .lean();
    return doc ? publicationMeta(doc) : null;
  }));

export const getNewsMeta = cache((slug) =>
  safeLookup(async () => {
    const doc = await News.findOne({ slug, isActive: { $ne: false } })
      .select(PUBLICATION_FIELDS)
      .lean();
    return doc ? publicationMeta(doc) : null;
  }));

export const getEventMeta = cache((slug) =>
  safeLookup(async () => {
    const doc = await Event.findOne({ slug, isActive: true, status: { $ne: "draft" } })
      .select("title description imageUrl date category updatedAt")
      .lean();
    if (!doc) return null;
    // Imported past events carry an "Archived event…" notice as their
    // description; build a useful one from the event details instead.
    const own = /^archived event/i.test(doc.description || "") ? "" : doc.description;
    const summary = [
      `${doc.title} by the Automation Industry Association (AIA) India`,
      doc.category && `${doc.category.toLowerCase()}`,
      doc.date && `held on ${doc.date}`,
    ]
      .filter(Boolean)
      .join(", ");
    return {
      title: doc.title,
      description: pickText(own, `${summary}.`),
      image: [doc.imageUrl],
      modifiedTime: toIso(doc.updatedAt),
    };
  }));

export const getMemberMeta = cache((slug) =>
  safeLookup(async () => {
    const doc = await Member.findOne({ slug: String(slug).toLowerCase(), isActive: true })
      .select("name shortName about mission category logo coverLogo updatedAt")
      .lean();
    if (!doc) return null;
    return {
      title: doc.name,
      description: pickText(doc.about, doc.mission, doc.category),
      image: [doc.coverLogo, doc.logo],
      modifiedTime: toIso(doc.updatedAt),
    };
  }));
