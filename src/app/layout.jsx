import "./globals.css";
import PublicLayoutShell from "@/components/PublicLayoutShell";

import {
  SITE_URL,
  SITE_NAME,
  SITE_LEGAL_NAME,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
} from "@/utils/seo";

const DEFAULT_TITLE =
  "AIA India | Automation Industry Association - Smart Manufacturing";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | AIA India",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Automation Industry Association",
    "AIA India",
    "industrial automation India",
    "Industry 4.0",
    "smart manufacturing",
    "system integrators",
    "automation technology providers",
    "robotics",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_LEGAL_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/favicon.svg",
  },
};

// Tells search engines who AIA is (logo, contact, LinkedIn) and enables the
// sitelinks search box. Plain JSON-LD, rendered once in <head>.
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_LEGAL_NAME,
      alternateName: ["AIA India", "AIA"],
      url: SITE_URL,
      logo: `${SITE_URL}/aia-logo.png`,
      email: "director@aia-india.org",
      telephone: "+91-11-41659981",
      sameAs: [
        "https://www.linkedin.com/company/automation-industry-association",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-IN",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@200,300,400,500,600,700,1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="bg-[#F8FAFC] text-[#1E293B] antialiased selection:bg-[#0B1B2B] selection:text-white font-sans">
        <PublicLayoutShell>{children}</PublicLayoutShell>
      </body>
    </html>
  );
}
