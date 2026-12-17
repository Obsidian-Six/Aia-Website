import MemberShipPage from "@/views/membership/MemberShipPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Membership",
  description:
    "Join the Automation Industry Association (AIA) India. Membership benefits, eligibility and fees for automation technology providers and system integrators.",
  path: "/membership",
});

export default function Page() {
  return <MemberShipPage />;
}
