// Shared SEO settings and a helper that builds Next.js metadata for a page.
// Every page gets its own title, description, canonical URL and social tags.

export const SITE_URL = "https://www.aia-india.org";
export const SITE_NAME = "AIA India";
export const SITE_LEGAL_NAME = "Automation Industry Association";
export const DEFAULT_DESCRIPTION =
  "Automation Industry Association (AIA) India brings together automation technology providers, system integrators and manufacturers to advance industrial automation, Industry 4.0 and smart manufacturing in India.";
export const DEFAULT_OG_IMAGE = "/aia-logo.png";

const MAX_DESCRIPTION = 160;

// Plain text, single spaces, cut on a word boundary near 160 characters.
export const toDescription = (text, fallback = DEFAULT_DESCRIPTION) => {
  const clean = String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return fallback;
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 100 ? cut.lastIndexOf(" ") : cut.length)}…`;
};

// Only absolute http(s) images make sense for social previews; skip inline
// data: URIs and empty values.
export const toImage = (...candidates) => {
  for (const value of candidates) {
    const url = typeof value === "string" ? value : value?.url;
    if (typeof url === "string" && /^(https?:\/\/|\/)/.test(url)) return url;
  }
  return DEFAULT_OG_IMAGE;
};

export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noindex = false,
  publishedTime,
  modifiedTime,
}) {
  const desc = toDescription(description);
  const shareTitle = title || SITE_LEGAL_NAME;
  const images = [{ url: image, alt: shareTitle }];

  return {
    // No title (home page) keeps the layout's default title instead of erasing it.
    ...(title ? { title } : {}),
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      title: shareTitle,
      description: desc,
      images,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: desc,
      images: [image],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
