import PrivacyPolicyPage from "@/views/PrivacyPolicyPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for Automation Industry Association (AIA) India: how we collect, protect and use information across our website, events, publications and member services.",
  path: "/privacy-policy",
});



export default function Page() {
  return <PrivacyPolicyPage />;
}
