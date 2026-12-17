import { Suspense } from "react";
import SearchPage from "@/views/SearchPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Search",
  description:
    "Search the AIA India website.",
  path: "/search",
  noindex: true,
});

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading...</div>}>
      <SearchPage />
    </Suspense>
  );
}
