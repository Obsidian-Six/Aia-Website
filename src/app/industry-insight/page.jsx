import IndustryInsightPage from "@/views/IndustryInsightsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Industry Insights",
  description:
    "Industry insights from AIA India: articles, news, podcasts and smart factory videos on industrial automation, Industry 4.0 and manufacturing in India.",
  path: "/industry-insight",
});

export default function Page() {
  return <IndustryInsightPage />;
}
