import { Suspense } from "react";
import ManufacturersSelfAssessment from "@/views/ManufacturersSelfAssessment";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Manufacturers Self-Assessment",
  description:
    "Free self-assessment from AIA India to help manufacturers measure their automation and smart manufacturing readiness.",
  path: "/manufacturers-self-assessment",
});

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading...</div>}>
      <ManufacturersSelfAssessment />
    </Suspense>
  );
}
