import { notFound } from "next/navigation";
import MemberDetails from "@/views/membership/member-directory/MemberDetails";
import { getMemberMeta } from "@/server/seo/contentMeta";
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
  const meta = await getMemberMeta(slug);
  const path = `/membership/member-directory/${encodeURIComponent(slug)}`;

  if (meta === null) {
    return { title: "Member not found", robots: { index: false, follow: true } };
  }

  return pageMetadata({
    title: meta?.title || "Member",
    description: meta?.description,
    path,
    image: toImage(...(meta?.image || [])),
    type: "profile",
    publishedTime: meta?.publishedTime,
    modifiedTime: meta?.modifiedTime,
  });
}

export default async function Page({ params }) {
  const slug = decode((await params).slug);
  const meta = await getMemberMeta(slug);

  // null = no such (active) member: send a real 404 instead of an empty page.
  // undefined = lookup failed: render as usual and let the page load its data.
  if (meta === null) notFound();

  return (
    <>
      <MemberDetails />
    </>
  );
}
