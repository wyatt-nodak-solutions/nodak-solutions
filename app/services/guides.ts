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
    heading: "Should You Keep Your Current Website Platform?",
    lead: "I start with what a customer came to do. Whether they’re comparing products, asking for a quote or placing an order, I’ll walk through that task on a phone and see where it gets difficult.",
    section: "Where Visitors Get Stuck",
    rows: [
      [
        "People Call to Ask What You Sell",
        "Organize the catalog around how buyers choose. Give them photos, sizing, options and one clear next step on every product.",
      ],
      [
        "Every Quote Starts with More Questions",
        "Carry the selected products into the inquiry. Ask only for the details your staff needs to price the job.",
      ],
      [
        "Small Edits Need a Developer",
        "Try simpler editing controls first. If the platform still gets in the way, compare the cost of moving with the cost of maintaining workarounds.",
      ],
    ],
    example: {
      project: "mitts",
      screen: 0,
      height: 960,
      title: "A Shorter Path to a Quote",
      intro:
        "The catalog I built for Print My Mitts let buyers compare styles and request a quote without retyping product names.",
    },
    questions: [
      [
        "Can I Keep My Domain and Email?",
        "Usually, yes. I check which records run the website and which handle mail before planning changes. For a migration, I also map the old links to their new destinations.",
      ],
      [
        "Do I Need an Online Store?",
        "If buyers know the total at checkout, a store makes sense. When artwork, volume or timing affect the price, a detailed quote request can work better.",
      ],
      [
        "Can We Tackle Just One Page First?",
        "Yes. A good first step is to choose a frequently visited page and follow it through to the action you want someone to take. That tells us which other pages, if any, need to change.",
      ],
    ],
  },
  ai: {
    heading: "Which Tasks Could You Automate?",
    lead: "An inbox full of requests can mean hours of reading, copying details and writing similar replies. I build workflows that handle the routine steps and flag decisions for your team.",
    section: "Match the Tool to the Task",
    rows: [
      [
        "A Form with Consistent Fields",
        "Send those values directly to the next system. A straightforward connection can handle this without an AI model.",
      ],
      [
        "Emails or PDFs in Different Layouts",
        "Use AI to identify order details or draft a support response. Show the source document alongside the draft so staff can check it.",
      ],
      [
        "Missing or Conflicting Details",
        "Flag the exception and pause the handoff. A person checks the source, requests clarification and decides what happens next.",
      ],
    ],
    example: null,
    questions: [
      [
        "How Do We Know It’s Accurate Enough?",
        "We test representative examples with known answers, including corrections and messy attachments. We check errors field by field and decide which cases need review.",
      ],
      [
        "Where Does Customer Data Go?",
        "Before connecting a live system, I map what each service receives, who can see it and how long it stays there. We can start with redacted examples.",
      ],
      [
        "Can a Person Approve Replies Before They Go Out?",
        "Yes. I can route drafts into a review queue for your staff to edit or reject. The workflow can also escalate unusual requests to a person immediately.",
      ],
    ],
  },
  custom: {
    heading: "Should You Buy a Tool or Build One?",
    lead: "Start with the hardest part of a real job. I’ll try it against existing software and look closely at the steps your team would still have to do by hand.",
    section: "Where Custom Software Earns Its Place",
    rows: [
      [
        "A Standard Product Handles the Job",
        "Buy it. Compare setup, licensing and support costs, then check that you can export your data.",
      ],
      [
        "Two Systems Need the Same Details",
        "Connect them. Decide which system owns each field and what should happen if an update fails.",
      ],
      [
        "Your Workflow Needs a Missing Step",
        "Build that step first. A portal, mobile app or internal dashboard can work with your current database and tools.",
      ],
    ],
    example: {
      project: "fargo",
      screen: 0,
      height: 1050,
      title: "One Quote for Several Designs",
      intro:
        "The Fargo Apparel Design Studio keeps each product’s artwork, proof and size breakdown together, even when a buyer requests several items at once.",
    },
    questions: [
      [
        "Can We Test One Part Before Committing to the Whole Project?",
        "Yes. We can scope a working version of one task, such as turning an approved quote into a job, then review it together before expanding.",
      ],
      [
        "Who Owns the Code and Accounts?",
        "We’ll agree on source code ownership, account access and handoff in writing before the build. I’ll call out any third-party licenses and hosting requirements.",
      ],
      [
        "What Does It Cost to Keep Running?",
        "I separate the build estimate from recurring expenses like hosting, licenses and connected services. We’ll also agree on who handles updates and support.",
      ],
    ],
  },
} satisfies Record<ServiceId, Guide>;
