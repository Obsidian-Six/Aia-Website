import HomePage from "@/views/HomePage";
import { pageMetadata } from "@/utils/seo";

// Home keeps the site-wide default title.
export const metadata = pageMetadata({
  description:
    "Automation Industry Association (AIA) India connects automation technology providers, system integrators and manufacturers to build India's smart manufacturing future.",
  path: "/",
});

export default function Page() {
  return <HomePage />;
}
