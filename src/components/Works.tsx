import Link from "next/link";
import type { Route } from "next";
import { SvgButton } from "./SvgButton";
import { Morph } from "./PageSlide";
import { InteractiveDiagram } from "./InteractiveDiagram";
import { ProjectScene } from "./ProjectScene";
import { SectionHeading } from "./SectionHeading";
import { StackList } from "./StackList";
import { projectsByCategory } from "@/content/projects";
import { diagrams } from "@/content/diagrams";
import { profile } from "@/content/profile";
import { asset } from "@/content/site";
import type { Project } from "@/content/types";

function caseStudyHref(project: Project) {
  return `/work/${project.slug}/` as Route;
}

function Visual({ project }: { project: Project }) {
  const { visual } = project;

  if (visual.kind === "diagram") {
    return <InteractiveDiagram diagram={diagrams[visual.diagram]} />;
  }

  return (
    <Link
      href={caseStudyHref(project)}
      transitionTypes={["nav-forward"]}
      tabIndex={-1}
      aria-hidden="true"
      className="proj__media proj__media--scene"
      style={{
        background: `linear-gradient(140deg, ${visual.from}, ${visual.to})`,
      }}
    >
      <ProjectScene
        scene={visual.scene}
        accent={visual.from}
        label={project.blurb}
      />
      {project.tag && <span className="proj__tag">{project.tag}</span>}
    </Link>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article
      className="stack-card"
      data-spotlight=""
      style={{ "--i": index } as React.CSSProperties}
    >
      <div className="stack-card__text">
        <p className="stack-card__cat">{project.category}</p>
        <Morph name={`project-title-${project.slug}`}>
          <h3 className="stack-card__name">{project.name}</h3>
        </Morph>
        <p className="stack-card__summary">{project.caseStudy.summary}</p>
        <ul className="stack-card__stack" aria-label="Stack">
          {project.stack.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
        <div className="stack-card__links">
          <Link
            href={caseStudyHref(project)}
            transitionTypes={["nav-forward"]}
            className="proj__visit"
            aria-label={`${project.name} case study`}
          >
            Case study →
          </Link>
          {project.href && (
            <a
              className="proj__visit"
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.name}`}
            >
              Visit ↗
            </a>
          )}
        </div>
      </div>
      <div className="stack-card__visual">
        <Morph name={`project-visual-${project.slug}`}>
          <Visual project={project} />
        </Morph>
      </div>
    </article>
  );
}

export function Works() {
  const projects = projectsByCategory().flatMap((group) => group.items);

  return (
    <section id="works" className="mt-12 md:mt-32">
      <SectionHeading
        title="My works"
        subtitle="A few of my past and present projects"
      />

      <StackList>
        {projects.map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} />
        ))}
      </StackList>

      {profile.resumeHref && (
        <div className="mt-10 flex h-40 max-w-xl flex-col justify-center gap-3 px-5 shadow-2xl md:flex-row md:items-center md:justify-between md:gap-0 md:px-10">
          <p className="text-lg font-bold">I cook with these ingredients 👉</p>
          <SvgButton
            href={asset(profile.resumeHref)}
            label="MY RESUME"
            download
            ariaLabel="Download my resume"
          />
        </div>
      )}
    </section>
  );
}
