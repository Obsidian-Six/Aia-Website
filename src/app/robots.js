import { headers } from "next/headers";

const SITE_URL = "https://www.aia-india.org";
const LIVE_HOSTS = new Set(["www.aia-india.org", "aia-india.org"]);

// Served at /robots.txt. Only the live domain may be indexed; localhost,
// Vercel previews and the bare server IP tell search engines to stay away.
export default async function robots() {
  const host = ((await headers()).get("host") || "").split(":")[0].toLowerCase();

  if (!LIVE_HOSTS.has(host)) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/search", "/request-form/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
