import SectionLink from "@/components/SectionLink";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import Logo from "@/components/Logo";
import Header from "@/components/Header";
import { sections } from "@/constants/navigation";
import { origin, isPreview, pages } from "@/lib/metadata";
import SiteAnalytics from "@/components/SiteAnalytics";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "NoDak Solutions",
  // Version the icon URLs when the artwork changes to refresh browser caches.
  icons: {
    icon: [
      { url: "/favicon-96x96.png?v=bison-09-2", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico?v=bison-09-2", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon.svg?v=bison-09-2", sizes: "any", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png?v=bison-09-2", sizes: "180x180", type: "image/png" },
    other: {
      rel: "mask-icon",
      url: "/safari-pinned-tab.svg?v=bison-09-2",
      color: "#155ce5",
    },
  },
  robots: isPreview
    ? { index: false, follow: false }
    : { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#050d19" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="preload"
          href="/assets/saira-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/assets/DMSans_400Regular.woff"
          as="font"
          type="font/woff"
          crossOrigin="anonymous"
        />
      </head>
      <body id="home">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer>
          <div className="wrap">
            <div className="footerNav">
              <Logo />
              <nav aria-label="Footer">
                {sections.map(([id, label]) => (
                  <SectionLink key={id} section={id}>
                    {label}
                  </SectionLink>
                ))}
                <SectionLink section="contact">Contact</SectionLink>
              </nav>
              <div className="social">
                <a href="https://www.linkedin.com/in/wyatt-cuypers/">
                  LinkedIn
                </a>
                <a href="https://github.com/wyatt-nodak-solutions">GitHub</a>
              </div>
            </div>
            <div className="fine">
              <span>© {new Date().getFullYear()} NoDak Solutions LLC</span>
              <span>Fargo, North Dakota</span>
            </div>
          </div>
        </footer>
        {process.env.VERCEL_ENV === "production" && (
          <SiteAnalytics site={origin} paths={Object.keys(pages)} />
        )}
      </body>
    </html>
  );
}
