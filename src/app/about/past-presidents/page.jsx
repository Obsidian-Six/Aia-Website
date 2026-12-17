import PastPresidentsPage from "@/views/about/past-presidents/PastPresidentsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Past Presidents",
  description:
    "The past presidents of the Automation Industry Association (AIA) India who have led the association and shaped India's automation industry.",
  path: "/about/past-presidents",
});

export default function Page() {
  return <PastPresidentsPage />;
}
