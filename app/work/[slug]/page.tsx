import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectGallery from "@/components/ProjectGallery";
import { projects } from "@/constants/projects";
import { services } from "@/constants/services";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(projects).map(({ url }) => ({
    slug: url.replace("/work/", ""),
  }));
}

type CaseStudyProps = { params: Promise<{ slug: string }> };

function getCaseStudy(slug: string) {
  const entry = Object.entries(projects).find(
    ([, project]) => project.url === `/work/${slug}`,
  );
  if (!entry) notFound();
  return entry;
}

export async function generateMetadata({ params }: CaseStudyProps) {
  const [, project] = getCaseStudy((await params).slug);
  return pageMetadata(project.url);
}

export default async function CaseStudy({ params }: CaseStudyProps) {
  const [id, project] = getCaseStudy((await params).slug);
  const next = id === "fargo" ? projects.mitts : projects.fargo;
  const service = services[project.related];

  return (
    <article className={`inside case ${id}`}>
      <div className="wrap subhead">
        <div className="crumb">
          <Link href="/#work">Selected work</Link>
          <span aria-hidden="true">/</span>
          {project.role}
        </div>
        <h1>{project.name}</h1>
        <p>{project.summary}</p>
        {project.live && (
          <a className="under" href={project.live} target="_blank" rel="noopener">
            Visit {project.name}
          </a>
        )}
      </div>

      <ProjectGallery key={project.url} screens={project.screens} />

      <section className="paper section">
        <div className="wrap split">
          <div>
            <div className="kicker">The project</div>
            <h2>{project.title}</h2>
          </div>
          <div className="prose">
            <h3>What the shop needed</h3>
            <p>{project.need}</p>
            <h3>What I built</h3>
            <p>{project.solution}</p>
            <h3>{project.link ? "What’s live" : "At delivery"}</h3>
            <p>{project.result}</p>
            {project.validation && (
              <>
                <h3>What I tested</h3>
                <p>{project.validation}</p>
              </>
            )}
            {project.link && (
              <a
                className="under"
                href={project.link}
                target="_blank"
                rel="noopener"
              >
                {project.demo}
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="wrap closing">
        <div>
          <div className="kicker">Related service</div>
          <h2>
            <Link href={service.url}>{service.title}</Link>
          </h2>
        </div>
        <div className="actions">
          <a className="button" href={`/?project=${project.related}#contact`}>
            Discuss a project
          </a>
          <Link className="under" href={next.url}>
            Next case study · {next.name}
          </Link>
        </div>
      </div>
    </article>
  );
}
