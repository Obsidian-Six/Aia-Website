import TechnologyProvidersPage from "@/views/membership/TechnologyProvidersPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Membership for Technology Providers",
  description:
    "AIA India membership for automation technology providers: get in front of qualified buyers, build credibility and grow in India's manufacturing market.",
  path: "/technology-providers",
});

export default function Page() {
  return <TechnologyProvidersPage />;
}
