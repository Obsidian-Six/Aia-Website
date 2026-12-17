import AimsObjectivesPage from "@/views/about/aims-objectives/AimsObjectivesPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Aims & Objectives",
  description:
    "The aims and objectives of AIA India: our three pillars, blended learning initiatives and how we strengthen India's industrial automation ecosystem.",
  path: "/about/aims-objectives",
});

export default function Page() {
  return <AimsObjectivesPage />;
}
