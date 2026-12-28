export type ProjectScreen = readonly [
  label: string,
  desktop: string,
  mobile: string,
  caption: string,
  desktopAlt: string,
  mobileAlt: string,
];

export const projects = {
  fargo: {
    name: "Fargo Apparel",
    url: "/work/fargo-apparel",
    live: "https://fargoapparel.com/",
    link: "https://fargoapparel.com/#studio",
    label: "Custom Design Studio & WordPress integration",
    role: "Web design & custom software",
    coverHeight: 1050,
    title: "See the design before requesting a quote.",
    summary:
      "I built a custom Design Studio for WordPress. Customers can place artwork on a product, check the proof and send several designs in one quote request.",
    need: "To price a custom order, the shop needs to know which design goes on each item, where it belongs and how many of each size to make.",
    solution:
      "I redesigned the homepage and built a WordPress plugin that connects the Design Studio to the shop’s quote process. Customers can move and resize artwork, add lettering and choose quantities by size.",
    result:
      "A buyer can send shirts and hats in one request. In WordPress, the shop can retrieve the original artwork, proof and size breakdown for each item.",
    validation:
      "The catalog covered 33 product families. I tested a single quote with shirts in two sizes and an engraved mug, then verified that the shop could download the original artwork unchanged.",
    related: "custom",
    demo: "Try the live Design Studio",
    screens: [
      [
        "Design proof",
        "proof-desktop-pc55-editor",
        "proof-mobile-pc55-closer",
        "Move or resize artwork and lettering before choosing quantities by size. “FARGO” is example lettering entered in the live editor.",
        "Design proof, lettering controls and sizes for a red shirt",
        "Mobile proof with sample lettering on a red shirt",
      ],
      [
        "Homepage",
        "fa-desktop-home",
        "fa-mobile-home",
        "Customers can start designing from the homepage or browse the available products first.",
        "Fargo Apparel homepage with a print shop and stacked shirts",
        "Fargo Apparel mobile homepage",
      ],
      [
        "Color selection",
        "proof-desktop-dt6100-colors",
        "proof-mobile-dt6100-colors",
        "Product-specific colors let a buyer check a design against the garment they want to order.",
        "Hoodie color selector on the desktop designer",
        "Hoodie options on a phone",
      ],
    ],
  },
  mitts: {
    name: "Print My Mitts",
    url: "/work/print-my-mitts",
    live: null,
    link: null,
    label: "Product catalog & quote inquiries",
    role: "Web design & development",
    coverHeight: 960,
    title: "From comparing styles to requesting a quote.",
    summary:
      "I brought the catalog and inquiry form onto one page so buyers could compare mitts on a phone and send several styles in one quote request.",
    need: "A buyer choosing gifts for a crew needs to compare lining, fit and logo options before asking about a specific style.",
    solution:
      "For the same client behind Fargo Apparel, I built a responsive catalog with product details that opened in place. I redirected the old page addresses to the new catalog.",
    result:
      "The form carried over each selected style. Buyers could add quantities, sizing notes and a deadline, then review the request before sending it.",
    validation: null,
    related: "web",
    demo: null,
    screens: [
      [
        "Homepage",
        "mitts-desktop-home",
        "mitts-mobile-home",
        "Print My Mitts homepage as delivered in 2026. Buyers could browse the catalog or start a quote.",
        "Print My Mitts homepage as delivered in 2026, with outdoor winter photography",
        "Print My Mitts mobile homepage",
      ],
      [
        "Catalog",
        "mitts-desktop-products",
        "mitts-mobile-detail",
        "Browse a category, open a style and check its material, sizes and personalization options.",
        "Catalog of chopper mitts",
        "White Chopper Mitt product detail on a phone",
      ],
      [
        "Inquiry",
        "mitts-desktop-inquiry",
        "mitts-mobile-inquiry",
        "The product name travels with the buyer. The inquiry can include multiple selections and a target delivery date.",
        "Quote inquiry with a White Chopper Mitt selected",
        "Mobile inquiry with a selected product",
      ],
    ],
  },
} as const;
