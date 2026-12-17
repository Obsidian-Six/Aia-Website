import MemberDirectory from "@/views/membership/member-directory/MemberDirectory";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Member Directory",
  description:
    "Browse the AIA India member directory of industrial automation technology providers, system integrators and engineering solution companies.",
  path: "/membership/member-directory",
});

export default function Page() {
  return <MemberDirectory />;
}
