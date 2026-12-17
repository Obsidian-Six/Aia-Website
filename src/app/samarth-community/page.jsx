import SamarthCommunity from "@/views/SamarthCommunity";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Samarth Community",
  description:
    "Join the AIA India Samarth Community, a network for manufacturers and automation professionals to learn, share and grow together.",
  path: "/samarth-community",
});

export default function Page() {
  return <SamarthCommunity />;
}
