import { notFound } from "next/navigation";
import EventDetailsPage from "@/views/event/EventDetailsPage";
import { getEventMeta } from "@/server/seo/contentMeta";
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
  const meta = await getEventMeta(slug);
  const path = `/events/${encodeURIComponent(slug)}`;

  if (meta === null) {
    return { title: "Event not found", robots: { index: false, follow: true } };
  }

  return pageMetadata({
    title: meta?.title || "Event",
    description: meta?.description,
    path,
    image: toImage(...(meta?.image || [])),
    type: "website",
    publishedTime: meta?.publishedTime,
    modifiedTime: meta?.modifiedTime,
  });
}

export default async function Page({ params }) {
  const slug = decode((await params).slug);
  const meta = await getEventMeta(slug);

  // null = no such (active) event: send a real 404 instead of an empty page.
  // undefined = lookup failed: render as usual and let the page load its data.
  if (meta === null) notFound();

  return (
    <>
      <EventDetailsPage />
    </>
  );
}
