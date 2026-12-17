import RequestFormPage from "@/views/RequestForms/RequestFormPage";

// Forms are not landing pages; keep them out of search results.
export const metadata = {
  title: "Request Form",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <RequestFormPage />;
}
