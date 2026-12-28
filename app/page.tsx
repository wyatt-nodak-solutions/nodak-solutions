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
    "I’ll share a working version early. We’ll try a real task on a phone and with a keyboard, then fix the steps that slow people down.",
  ],
  [
    "Launch",
    "Once you approve, I’ll launch the project, walk your team through everyday updates and leave you with a guide you can use later.",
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
            Better Websites.
            <br className="wide-break" /> <span>Smarter Software.</span>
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
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M10 3v14m-6-6 6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </section>
      <section id="work" className="work wrap section">
        <h2 className="section-title">Selected Work</h2>
        <div className="projects">
          {Object.entries(projects).map(([id, p]) => (
            <Link key={id} className={"project " + id} href={p.url}>
              <div className="frame">
                <Image
                  src={`/assets/${p.screens[0][1]}.webp`}
                  width={1440}
                  height={p.coverHeight}
                  alt={p.screens[0][4]}
                  sizes="(max-width: 700px) 79vw, (max-width: 1440px) 38vw, 535px"
                  quality={82}
                />
              </div>
              <div className="caption">
                <h3>{p.name}</h3>
                <p>{p.label}</p>
                <span className="under">
                  <span>View case study</span>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 10H17.5M11.5 4L17.5 10L11.5 16"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="services" className="section services paper">
        <div className="wrap split">
          <div className="intro">
            <div className="kicker">Services</div>
            <h2>Where I Can Help</h2>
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
              I’m Wyatt Cuypers, a software engineer in Fargo, North Dakota.
              I graduated from North Dakota State University in 2023 and am
              pursuing an M.S. in Software and Security Engineering there.
            </p>
            <p>
              I’ve built mobile apps that work offline, interactive maps and
              custom WordPress tools. For Fargo Apparel, I connected the design
              customers see on screen to the artwork and quantities the shop
              needs to price each order.
            </p>
          </div>
        </div>
      </section>
      <section className="process wrap section" id="process">
        <h2 className="section-title">How It Works</h2>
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
            <h2>What Would You Like to Make Easier?</h2>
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
