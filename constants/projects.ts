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
    label: "Homepage & custom Design Studio",
    role: "Web design & custom software",
    file: "fa",
    title: "See the design before requesting a quote.",
    summary:
      "Choose a shirt, add artwork and check the proof. A custom Design Studio keeps every design, size and quantity together in one request.",
    need: "To price a custom order, the shop needs to know which design goes on each item, where it belongs and how many of each size to make.",
    solution:
      "I redesigned the homepage and built a Design Studio where customers choose a product and color, upload artwork and position lettering on a proof.",
    result:
      "A customer can request a quote for shirts and hats together. The shop sees each product’s proof, artwork and quantities by size in one place.",
    related: "custom",
    demo: "Try the live Design Studio",
    screens: [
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
      [
        "Design proof",
        "proof-desktop-pc55-editor",
        "proof-mobile-pc55-closer",
        "Move or resize artwork and lettering before choosing quantities by size. “FARGO” is example lettering entered in the live editor.",
        "Design proof, lettering controls and sizes for a red shirt",
        "Mobile proof with sample lettering on a red shirt",
      ],
    ],
  },
  mitts: {
    name: "Print My Mitts",
    url: "/work/print-my-mitts",
    live: "https://www.printmymitts.com/",
    link: null,
    label: "Product catalog & quote inquiries",
    role: "Web design & development",
    file: "mitts",
    title: "From comparing styles to requesting a quote.",
    summary:
      "I built a mobile catalog that let buyers compare mitts and add several styles to one quote request.",
    need: "A buyer choosing gifts for a crew needs to compare lining, fit and logo options before asking about a specific style.",
    solution:
      "I brought the catalog and quote form onto one responsive page. Buyers could check product details and return to the same spot in the catalog.",
    result:
      "The form carried over each selected style. Buyers could add quantities, sizing notes and a deadline, then review the request before sending it.",
    related: "web",
    demo: null,
    screens: [
      [
        "Homepage",
        "mitts-desktop-home",
        "mitts-mobile-home",
        "The homepage at delivery gave buyers two starting points. They could compare products or start a quote.",
        "Print My Mitts homepage with outdoor winter photography",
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
