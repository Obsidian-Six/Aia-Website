import { Suspense } from "react";
import SearchPage from "@/views/SearchPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading...</div>}>
      <SearchPage />
    </Suspense>
  );
}
