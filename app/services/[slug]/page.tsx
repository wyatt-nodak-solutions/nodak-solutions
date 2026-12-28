import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import AutomationExample from "@/components/AutomationExample";
import { projects } from "@/constants/projects";
import { services } from "@/constants/services";
import { pageMetadata } from "@/lib/metadata";
import { guides, type WorkExample } from "../guides";

type ServicePageProps = { params: Promise<{ slug: string }> };
const serviceList = Object.values(services);

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceList.map(({ url }) => ({
    slug: url.replace("/services/", ""),
  }));
}

function getService(slug: string) {
  const service = serviceList.find(({ url }) => url === `/services/${slug}`);
  if (!service) notFound();
  return service;
}

export async function generateMetadata({ params }: ServicePageProps) {
  return pageMetadata(getService((await params).slug).url);
}

function ProjectExample({ example }: { example: WorkExample }) {
  const project = projects[example.project];
  const [, desktop, , , alt] = project.screens[example.screen];

  return (
    <div className="wrap example">
      <div>
        <div className="kicker">{project.name}</div>
        <h2>{example.title}</h2>
        <p>{example.intro}</p>
        <Link className="under" href={project.url}>
          Read the case study
        </Link>
      </div>
      <Link
        className={`project ${example.project}`}
        href={project.url}
        aria-label={`View ${project.name} case study`}
      >
        <div className="frame">
          <Image
            src={`/assets/${desktop}.webp`}
            alt={alt}
            width={1440}
            height={example.height}
            loading="lazy"
            sizes="(max-width: 870px) 78vw, (max-width: 1440px) 39vw, 550px"
            quality={82}
          />
        </div>
      </Link>
    </div>
  );
}

export default async function ServicePage({ params }: ServicePageProps) {
  const service = getService((await params).slug);
  const guide = guides[service.id];
  const contact = `/?project=${service.id}#contact`;

  return (
    <article className="inside">
      <div className="wrap subhead service-head">
        <div className="crumb">
          <Link href="/#services">Services</Link>
          <span aria-hidden="true">/</span>
          {service.title}
        </div>
        <h1>{guide.heading}</h1>
        <p>{guide.lead}</p>
        <a className="button" href={contact}>
          Discuss a project
        </a>
      </div>
      <section className="section paper">
        <div className="wrap split">
          <div>
            <div className="kicker">Where to start</div>
            <h2>{guide.section}</h2>
          </div>
          <div className="prose">
            {guide.rows.map(([heading, paragraph]) => (
              <Fragment key={heading}>
                <h3>{heading}</h3>
                <p>{paragraph}</p>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section
        className="section"
        id={service.id === "ai" ? "example" : undefined}
      >
        {guide.example ? (
          <ProjectExample example={guide.example} />
        ) : (
          <AutomationExample />
        )}
      </section>
      <section className="paper section">
        <div className="wrap split">
          <h2>Common questions</h2>
          <div>
            {guide.questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap closing">
        <h2>Tell me about your project.</h2>
        <a className="button" href={contact}>
          Discuss a project
        </a>
        <Link href="/#services" className="under">
          All services
        </Link>
      </div>
    </article>
  );
}
