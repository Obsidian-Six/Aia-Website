import LearnMorePage from "@/views/LearnMorePage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Learn More about AIA",
  description:
    "Discover how AIA India supports manufacturers, technology providers and system integrators across India's industrial automation ecosystem.",
  path: "/learn-more",
});

export default function Page() {
  return <LearnMorePage />;
}
