import CampusConnectPage from "@/views/CampusConnectPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Campus Connect",
  description:
    "AIA India Campus Connect programme.",
  path: "/campus-connect",
  noindex: true,
});

export default function Page() {
  return <CampusConnectPage />;
}
