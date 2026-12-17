import ExecutiveCouncilPage from "@/views/about/executive-council/ExecutiveCouncilPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Executive Council",
  description:
    "Meet the Executive Council of the Automation Industry Association (AIA) India, the industry leaders guiding the association's direction.",
  path: "/about/executive-council",
});

export default function Page() {
  return <ExecutiveCouncilPage />;
}
