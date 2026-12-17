import TalentConnectPage from "@/views/TalentConnectPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Talent Connect",
  description:
    "AIA India Talent Connect links automation companies with skilled engineers and students to build India's industrial automation workforce.",
  path: "/talent-connect",
});

export default function Page() {
  return <TalentConnectPage />;
}
