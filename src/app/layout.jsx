import "./globals.css";
import PublicLayoutShell from "@/components/PublicLayoutShell";

export const metadata = {
  title: "AIA | Automation Industry Association India - Smart Manufacturing",
  description:
    "Automation Industry Association (AIA) India - Empowering manufacturers with Industrial Automation, Robotics, Industry 4.0, AI and Collaborative Innovation.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@200,300,400,500,600,700,1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAFC] text-[#1E293B] antialiased selection:bg-[#0B1B2B] selection:text-white font-sans">
        <PublicLayoutShell>{children}</PublicLayoutShell>
      </body>
    </html>
  );
}
