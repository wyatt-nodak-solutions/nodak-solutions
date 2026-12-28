import Image from "next/image";
import Link from "next/link";
import Inquiry from "@/components/Inquiry";
import { projects } from "@/constants/projects";
import { services, type ServiceId } from "@/constants/services";
import { email } from "@/constants/navigation";
import { origin, pageMetadata } from "@/lib/metadata";

export const metadata = {
  ...pageMetadata("/"),
  verification:
    process.env.VERCEL_ENV === "production"
      ? { google: "v9eYzL2yaKkl4YIdKmwVrCFrObOrAVJI7wHPbnYnjKg" }
      : undefined,
};

const steps = [
  [
    "Discovery",
    "Show me where the work slows down. We’ll choose the first problem to solve and agree on the scope, price and timing.",
  ],
  [
    "Build",
    "I’ll put a working version in your hands early. We’ll try it with a real example and adjust what gets in the way.",
  ],
  [
    "Launch",
    "We’ll check the important steps together. Once you approve, I’ll launch the project and show you how to manage it.",
  ],
] as const;

function ServiceIcon({ id }: { id: ServiceId }) {
  const icons = {
    web: (
      <>
        <rect x="3" y="5" width="26" height="22" rx="3" />
        <path d="M3 12h26M8 8.5h.1m3.5 0h.1M12 12v15" />
      </>
    ),
    ai: (
      <>
        <rect x="3" y="3" width="10" height="10" rx="2" />
        <rect x="19" y="19" width="10" height="10" rx="2" />
        <path d="M19 8h3q2 0 2 2v4M8 18v4q0 2 2 2h3" />
        <circle cx="24" cy="8" r="1.5" />
        <circle cx="8" cy="24" r="1.5" />
      </>
    ),
    custom: <path d="M2 10l14-7 14 7-14 7zM2 16l14 7 14-7M2 22l14 7 14-7" />,
  };
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[id]}
    </svg>
  );
}

const studio = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "NoDak Solutions",
  legalName: "NoDak Solutions LLC",
  url: origin,
  email,
  logo: origin + "/bison-512.png",
  founder: { "@type": "Person", name: "Wyatt Cuypers" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Fargo",
    addressRegion: "ND",
    addressCountry: "US",
  },
  knowsAbout: Object.values(services).map((s) => s.title),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(studio).replace(/</g, "\\u003c"),
        }}
      />
      <section className="hero">
        <Image
          className="art"
          src="/assets/fold.webp"
          alt=""
          width={1536}
          height={1024}
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 520px) 115vw, (max-width: 700px) 95vw, 68vw"
          quality={82}
        />
        <div className="wrap">
          <div className="kicker">
            <span>Independent software firm</span>
            <span className="divider" />
            <span className="location">Fargo, ND</span>
          </div>
          <h1>
            Better websites.
            <br className="wide-break" /> <span>Smarter software.</span>
          </h1>
          <p>
            Web design, custom software and AI automation that make it easier to
            request a quote, book a service or manage an order.
          </p>
          <div className="actions">
            <a href="#contact" className="button">
              Discuss a project
            </a>
            <a className="secondary" href="#work">
              View work
            </a>
          </div>
        </div>
      </section>
      <section id="work" className="work wrap">
        <h2 className="work-top">Selected work</h2>
        <div className="projects">
          {Object.entries(projects).map(([id, p]) => (
            <Link key={id} className={"project " + id} href={p.url}>
              <div className="frame">
                <Image
                  src={"/assets/" + p.file + "-desktop-home.webp"}
                  width={1440}
                  height={960}
                  alt={p.screens[0][4]}
                  sizes="(max-width: 700px) 79vw, (max-width: 1440px) 38vw, 535px"
                  quality={82}
                />
              </div>
              <div className="caption">
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.label}</p>
                </div>
                <span className="under">View case study</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="services" className="section services paper">
        <div className="wrap split">
          <div className="intro">
            <div className="kicker">Services</div>
            <h2>Where I can help.</h2>
            <p>
              Start with the task you want to make easier. I’ll help you decide
              what’s worth building.
            </p>
          </div>
          <div>
            {Object.values(services).map((service) => (
              <Link className="service" key={service.id} href={service.url}>
                <ServiceIcon id={service.id} />
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.summary}</p>
                  <span className="under">{service.linkText}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="about" className="section about">
        <div className="wrap split">
          <div>
            <div className="kicker">About the founder</div>
            <h2>Hi, I’m Wyatt.</h2>
          </div>
          <div>
            <p className="lead">
              When you hire NoDak Solutions, you work directly with the engineer
              building your project.
            </p>
            <p>
              I’m Wyatt Cuypers, a software engineer based in Fargo, North
              Dakota. Since graduating from North Dakota State University in
              2023, I’ve built mobile apps with offline features, interactive
              maps and the services behind them.
            </p>
            <p>
              Show me how a customer places an order or how you track a job
              today. That’s where I start when I design the tools you’ll use
              tomorrow.
            </p>
          </div>
        </div>
      </section>
      <section className="process wrap" id="process">
        <h2 className="kicker">How it works</h2>
        <div className="steps">
          {steps.map(([name, copy]) => (
            <article key={name}>
              <h3>{name}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section contact" id="contact">
        <div className="wrap contact-grid">
          <div>
            <div className="kicker">Discuss a project</div>
            <h2>What would you like to make easier?</h2>
            <p>
              Tell me what happens today and how you’d like it to work. A few
              sentences are enough.
            </p>
            <div className="direct">
              <span>Prefer email?</span>
              <a href={"mailto:" + email}>{email}</a>
            </div>
          </div>
          <Inquiry />
        </div>
      </section>
    </>
  );
}
