export const services = {
  web: {
    id: "web",
    title: "Web design & development",
    url: "/services/web-design",
    summary:
      "Help people find the right product, request a quote or place an order. I design and rebuild business websites, catalogs and online stores for any screen.",
    linkText: "Explore web design",
  },
  ai: {
    id: "ai",
    title: "AI integration & automation",
    url: "/services/ai-automation",
    summary:
      "Give your team less to retype. I connect existing tools, extract details from documents and draft support replies for someone to review.",
    linkText: "Explore automation",
  },
  custom: {
    id: "custom",
    title: "Custom software",
    url: "/services/custom-software",
    summary:
      "Let customers check an order in a portal or staff track jobs on a shared dashboard. I build web and mobile apps that connect to your existing systems.",
    linkText: "Explore custom software",
  },
} as const;

export type ServiceId = keyof typeof services;
