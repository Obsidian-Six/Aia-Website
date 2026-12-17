import SystemIntegratorsPage from "@/views/membership/SystemIntegratorsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Membership for Service Providers & System Integrators",
  description:
    "AIA India membership for system integrators and service providers: demonstrate credibility to buyers and connect with manufacturers across India.",
  path: "/service-providers",
});

export default function Page() {
  return <SystemIntegratorsPage />;
}
