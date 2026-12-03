import { Suspense } from "react";
import ManufacturersSelfAssessment from "@/views/ManufacturersSelfAssessment";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading...</div>}>
      <ManufacturersSelfAssessment />
    </Suspense>
  );
}
