import ContactUsPage from "@/views/ContactUsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact the Automation Industry Association (AIA) India. Email, phone and enquiry form for membership, events and partnerships.",
  path: "/contact-us",
});

export default function Page() {
  return <ContactUsPage />;
}
