import NewsPage from "@/views/publication/news/NewsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "News",
  description:
    "Latest news from the Automation Industry Association (AIA) India and India's industrial automation and smart manufacturing sector.",
  path: "/industry-insight/news",
});

export default function Page() {
  return <NewsPage />;
}
