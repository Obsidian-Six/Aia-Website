import AboutPage from "@/views/about/AboutPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "About AIA",
  description:
    "Learn about the Automation Industry Association (AIA) India: our story, leadership and role in advancing industrial automation and smart manufacturing in India.",
  path: "/about",
});

export default function Page() {
  return <AboutPage />;
}
