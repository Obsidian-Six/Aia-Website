import ArticlesPage from "@/views/publication/ArticlesPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Articles",
  description:
    "Articles from AIA India on industrial automation, process control, robotics, Industry 4.0 and the future of manufacturing in India.",
  path: "/industry-insight/articles",
});

export default function Page() {
  return <ArticlesPage />;
}
