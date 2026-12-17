import IAFSMPage from "@/views/IAFSMPage";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "IAFSM - IITD-AIA Foundation for Smart Manufacturing",
  description:
    "IITD-AIA Foundation for Smart Manufacturing (IAFSM): a smart manufacturing and learning facility under the Government of India's Samarth Udyog Mission.",
  path: "/iafsm",
});

export default function Page() {
  return <IAFSMPage />;
}
