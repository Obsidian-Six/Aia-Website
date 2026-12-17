import { notFound } from "next/navigation";
import ArticleDetailsPage from "@/views/publication/ArticleDetailsPage";
import { getArticleMeta } from "@/server/seo/contentMeta";
import { pageMetadata, toImage, SITE_URL } from "@/utils/seo";

const decode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export async function generateMetadata({ params }) {
  const slug = decode((await params).slug);
  const meta = await getArticleMeta(slug);
  const path = `/industry-insight/articles/${encodeURIComponent(slug)}`;

  if (meta === null) {
    return { title: "Article not found", robots: { index: false, follow: true } };
  }

  return pageMetadata({
    title: meta?.title || "Article",
    description: meta?.description,
    path,
    image: toImage(...(meta?.image || [])),
    type: "article",
    publishedTime: meta?.publishedTime,
    modifiedTime: meta?.modifiedTime,
  });
}

export default async function Page({ params }) {
  const slug = decode((await params).slug);
  const meta = await getArticleMeta(slug);

  // null = no such (active) article: send a real 404 instead of an empty page.
  // undefined = lookup failed: render as usual and let the page load its data.
  if (meta === null) notFound();

  const structuredData = meta && {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.description || undefined,
    image: [new URL(toImage(...(meta.image || [])), SITE_URL).toString()],
    datePublished: meta.publishedTime,
    dateModified: meta.modifiedTime || meta.publishedTime,
    mainEntityOfPage: `${SITE_URL}/industry-insight/articles/${encodeURIComponent(slug)}`,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <ArticleDetailsPage />
    </>
  );
}
