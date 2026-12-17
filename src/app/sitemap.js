import { connectDB } from "@/server/config/db";
import { Article } from "@/server/models/Article";
import { News } from "@/server/models/News";
import { Event } from "@/server/models/Event";
import Member from "@/server/models/Member";

// Served at /sitemap.xml. Rebuilt at most once an hour, so new articles, news,
// events and members appear without a redeploy.
export const revalidate = 3600;

const SITE_URL = "https://www.aia-india.org";

// Public pages. Duplicates (/home, /about-us, /ifsm), the unlinked
// /campus-connect page, search, forms and admin are left out on purpose.
const STATIC_PAGES = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about/aims-objectives", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about/executive-council", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about/past-presidents", priority: 0.6, changeFrequency: "yearly" },
  { path: "/membership", priority: 0.9, changeFrequency: "monthly" },
  { path: "/membership/member-directory", priority: 0.8, changeFrequency: "weekly" },
  { path: "/technology-providers", priority: 0.7, changeFrequency: "monthly" },
  { path: "/service-providers", priority: 0.7, changeFrequency: "monthly" },
  { path: "/industry-insight", priority: 0.8, changeFrequency: "weekly" },
  { path: "/industry-insight/all-entries", priority: 0.7, changeFrequency: "weekly" },
  { path: "/industry-insight/articles", priority: 0.7, changeFrequency: "weekly" },
  { path: "/industry-insight/news", priority: 0.7, changeFrequency: "weekly" },
  { path: "/talent-connect", priority: 0.7, changeFrequency: "monthly" },
  { path: "/events", priority: 0.8, changeFrequency: "weekly" },
  { path: "/iafsm", priority: 0.6, changeFrequency: "monthly" },
  { path: "/samarth-community", priority: 0.6, changeFrequency: "monthly" },
  { path: "/manufacturers-self-assessment", priority: 0.6, changeFrequency: "monthly" },
  { path: "/learn-more", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact-us", priority: 0.7, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
];

const DYNAMIC_SOURCES = [
  { model: Article, filter: { isActive: { $ne: false } }, prefix: "/industry-insight/articles/", priority: 0.6 },
  { model: News, filter: { isActive: { $ne: false } }, prefix: "/industry-insight/news/", priority: 0.6 },
  { model: Event, filter: { isActive: true, status: { $ne: "draft" } }, prefix: "/events/", priority: 0.6 },
  { model: Member, filter: { isActive: true }, prefix: "/membership/member-directory/", priority: 0.5 },
];

const getDynamicEntries = async () => {
  try {
    await connectDB();
    const groups = await Promise.all(
      DYNAMIC_SOURCES.map(async ({ model, filter, prefix, priority }) => {
        const docs = await model
          .find({ ...filter, slug: { $nin: [null, ""] } })
          .select("slug updatedAt")
          .lean();
        return docs.map((doc) => ({
          url: `${SITE_URL}${prefix}${encodeURIComponent(doc.slug)}`,
          lastModified: doc.updatedAt || undefined,
          changeFrequency: "monthly",
          priority,
        }));
      })
    );
    return groups.flat();
  } catch (error) {
    // Never fail the sitemap: fall back to the static pages.
    console.error("[sitemap] dynamic entries skipped:", error.message);
    return [];
  }
};

export default async function sitemap() {
  const now = new Date();
  const staticEntries = STATIC_PAGES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  return [...staticEntries, ...(await getDynamicEntries())];
}
