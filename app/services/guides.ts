import type { projects } from "@/constants/projects";
import type { ServiceId } from "@/constants/services";

export type WorkExample = {
  project: keyof typeof projects;
  screen: number;
  height: number;
  title: string;
  intro: string;
};

type Guide = {
  heading: string;
  lead: string;
  section: string;
  rows: [heading: string, paragraph: string][];
  questions: [question: string, answer: string][];
  example: WorkExample | null;
};

export const guides = {
  web: {
    heading: "Should you keep your current website platform?",
    lead: "I start with what a customer came to do. Whether they’re comparing products, asking for a quote or placing an order, I’ll walk through that task on a phone and see where it gets difficult.",
    section: "Where visitors get stuck.",
    rows: [
      [
        "People call to ask what you sell.",
        "Organize the catalog around how buyers choose. Give them photos, sizing, options and one clear next step on every product.",
      ],
      [
        "Every quote starts with more questions.",
        "Carry the selected products into the inquiry. Ask only for the details your staff needs to price the job.",
      ],
      [
        "Small edits need a developer.",
        "Try simpler editing controls first. If the platform still gets in the way, compare the cost of moving with the cost of maintaining workarounds.",
      ],
    ],
    example: {
      project: "mitts",
      screen: 0,
      height: 960,
      title: "A shorter path to a quote.",
      intro:
        "The catalog I built for Print My Mitts let buyers compare styles and request a quote without retyping product names.",
    },
    questions: [
      [
        "Can I keep my domain and email?",
        "Usually, yes. I check which records run the website and which handle mail before planning changes. For a migration, I also map the old links to their new destinations.",
      ],
      [
        "Do I need an online store?",
        "If buyers know the total at checkout, a store makes sense. When artwork, volume or timing affect the price, a detailed quote request can work better.",
      ],
      [
        "Can we tackle just one page first?",
        "Yes. A good first step is to choose a frequently visited page and follow it through to the action you want someone to take. That tells us which other pages, if any, need to change.",
      ],
    ],
  },
  ai: {
    heading: "Which tasks could you automate?",
    lead: "An inbox full of requests can mean hours of reading, copying details and writing similar replies. I build workflows that handle the routine steps and flag decisions for your team.",
    section: "Match the tool to the task.",
    rows: [
      [
        "A form with consistent fields",
        "Send those values directly to the next system. A straightforward connection can handle this without an AI model.",
      ],
      [
        "Emails or PDFs in different layouts",
        "Use AI to identify order details or draft a support response. Show the source document alongside the draft so staff can check it.",
      ],
      [
        "Missing or conflicting details",
        "Flag the exception and pause the handoff. A person checks the source, requests clarification and decides what happens next.",
      ],
    ],
    example: null,
    questions: [
      [
        "How do we know it’s accurate enough?",
        "We test representative examples with known answers, including corrections and messy attachments. We check errors field by field and decide which cases need review.",
      ],
      [
        "Where does customer data go?",
        "Before connecting a live system, I map what each service receives, who can see it and how long it stays there. We can start with redacted examples.",
      ],
      [
        "Can a person approve replies before they go out?",
        "Yes. I can route drafts into a review queue for your staff to edit or reject. The workflow can also escalate unusual requests to a person immediately.",
      ],
    ],
  },
  custom: {
    heading: "Should you buy a tool or build one?",
    lead: "Start with the hardest part of a real job. I’ll try it against existing software and look closely at the steps your team would still have to do by hand.",
    section: "Where custom software earns its place.",
    rows: [
      [
        "A standard product handles the job.",
        "Buy it. Compare setup, licensing and support costs, then check that you can export your data.",
      ],
      [
        "Two systems need the same details.",
        "Connect them. Decide which system owns each field and what should happen if an update fails.",
      ],
      [
        "Your workflow needs a missing step.",
        "Build that step first. A portal, mobile app or internal dashboard can work with your current database and tools.",
      ],
    ],
    example: {
      project: "fargo",
      screen: 2,
      height: 1050,
      title: "One quote for several designs.",
      intro:
        "The Fargo Apparel Design Studio keeps each product’s artwork, proof and size breakdown together, even when a buyer requests several items at once.",
    },
    questions: [
      [
        "Can we test one part before committing to the whole project?",
        "Yes. We can scope a working version of one task, such as turning an approved quote into a job, then review it together before expanding.",
      ],
      [
        "Who owns the code and accounts?",
        "We’ll agree on source code ownership, account access and handoff in writing before the build. I’ll call out any third-party licenses and hosting requirements.",
      ],
      [
        "What does it cost to keep running?",
        "I separate the build estimate from recurring expenses like hosting, licenses and connected services. We’ll also agree on who handles updates and support.",
      ],
    ],
  },
} satisfies Record<ServiceId, Guide>;
