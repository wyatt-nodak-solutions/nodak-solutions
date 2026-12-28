"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";

export default function SiteAnalytics({
  site,
  paths,
}: {
  site: string;
  paths: string[];
}) {
  const path = usePathname();
  if (
    typeof window === "undefined" ||
    window.location.origin !== site ||
    !paths.includes(path)
  )
    return null;

  // Only public page views. Never forward arbitrary query values, fragments,
  // unknown paths or form data. Keep one shared campaign tag for outreach.
  const beforeSend: BeforeSend = (event) => {
    if (event.type !== "pageview") return null;
    let url: URL;
    try {
      url = new URL(event.url, site);
    } catch {
      return null;
    }
    if (url.origin !== site || !paths.includes(url.pathname)) return null;
    const clean = new URL(url.pathname, site);
    if (url.searchParams.get("utm_source") === "outreach") {
      clean.searchParams.set("utm_source", "outreach");
    }
    return { ...event, url: clean.href };
  };

  return <Analytics path={path} route={path} beforeSend={beforeSend} />;
}
