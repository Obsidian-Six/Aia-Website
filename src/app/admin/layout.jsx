// The admin CMS must never show up in search results.
export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }) {
  return children;
}
