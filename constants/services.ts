export const services = {
  web: {
    id: "web",
    title: "Web Design & Development",
    url: "/services/web-design",
    summary:
      "I build websites, catalogs and online stores that help people find what they need on any screen. Your team can update everyday content without editing code.",
    linkText: "Explore web design",
  },
  ai: {
    id: "ai",
    title: "AI Integration & Automation",
    url: "/services/ai-automation",
    summary:
      "Give your team less to retype. I connect existing tools, extract details from documents and draft support replies for someone to review.",
    linkText: "Explore automation",
  },
  custom: {
    id: "custom",
    title: "Custom Software",
    url: "/services/custom-software",
    summary:
      "Let customers check an order in a portal or staff track jobs on a shared dashboard. I build web and mobile apps that connect to your existing systems.",
    linkText: "Explore custom software",
  },
} as const;

export type ServiceId = keyof typeof services;
