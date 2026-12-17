import EventsPage from "@/views/event/EventsPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Events",
  description:
    "Upcoming and past AIA India events: conferences, workshops and webinars on industrial automation and smart manufacturing across India.",
  path: "/events",
});

export default function Page() {
  return <EventsPage />;
}
