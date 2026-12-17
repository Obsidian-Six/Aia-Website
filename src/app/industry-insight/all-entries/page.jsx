import AllEntriesPage from "@/views/publication/AllEntriesPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "All Industry Insights",
  description:
    "All AIA India articles and news on industrial automation, robotics, process control and smart manufacturing in one place.",
  path: "/industry-insight/all-entries",
});

export default function Page() {
  return <AllEntriesPage />;
}
