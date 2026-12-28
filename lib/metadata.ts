import type { Metadata } from "next";
import { projects } from "@/constants/projects";

export const origin = "https://www.nodaksolutions.com";
export const isPreview =
  process.env.VERCEL_ENV === "preview" ||
  process.env.NODE_ENV === "development";
export const pages = {
  "/": {
    title: "Web design & custom software in Fargo, ND",
    description:
      "Independent software firm in Fargo, ND. Explore web design, custom software and practical AI automation for your business.",
    card: "studio",
    lines: ["Better websites.", "Smarter software."],
  },
  "/work/fargo-apparel": {
    title: "Fargo Apparel case study",
    description: projects.fargo.summary,
    card: "fargo-apparel",
    lines: ["Fargo Apparel", "Custom Design Studio"],
  },
  "/work/print-my-mitts": {
    title: "Print My Mitts case study",
    description: projects.mitts.summary,
    card: "print-my-mitts",
    lines: ["Print My Mitts", "Catalog & quote requests"],
  },
  "/services/web-design": {
    title: "Web design & development in Fargo, ND",
    description:
      "Plan a website redesign, online store or product catalog. Learn how to keep useful parts of your current site and help customers request a quote.",
    card: "web-design",
    lines: ["Web design", "& development"],
  },
  "/services/ai-automation": {
    title: "AI integration & automation in Fargo, ND",
    description:
      "See how a business can turn customer emails and documents into job details and draft replies, with a person reviewing the result.",
    card: "ai-automation",
    lines: ["AI integration", "& automation"],
  },
  "/services/custom-software": {
    title: "Custom software development in Fargo, ND",
    description:
      "Should you buy, connect or build software? Explore custom web and mobile apps, customer portals and internal tools for your business.",
    card: "custom-software",
    lines: ["Custom software", "for your business"],
  },
} as const;
export function pageMetadata(path: keyof typeof pages): Metadata {
  const { title: label, description, card, lines } = pages[path];
  const title = label + " | NoDak Solutions";
  const image = {
    url: origin + "/share/" + card + "?v=bison",
    width: 1200,
    height: 630,
    alt: "NoDak Solutions · " + lines.join(" "),
  };
  return {
    title,
    description,
    alternates: { canonical: origin + path },
    openGraph: {
      title,
      description,
      type: "website",
      url: origin + path,
      siteName: "NoDak Solutions",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
