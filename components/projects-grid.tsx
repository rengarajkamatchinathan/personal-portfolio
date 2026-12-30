import { ProjectCard } from "@/components/project-card"
import { ArrowCta } from "@/components/cta"
import { SectionEyebrow } from "@/components/section-eyebrow"
import { projects } from "@/data/projects"

// Homepage shows one row; the full filterable list lives on /projects.
const FEATURED_COUNT = 3

export function ProjectsGrid() {
  const featured = projects.slice(0, FEATURED_COUNT)

  return (
    <section id="projects" className="px-4 sm:px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 sm:mb-14 space-y-3 animate-fade-in-up">
          <SectionEyebrow path="projects" />
          <h2 className="section-title">Projects</h2>
          <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            A selection of what I&apos;ve built — products, clones, and AI experiments.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        <div className="mt-10 lg:mt-12 animate-fade-in-up stagger-4">
          <ArrowCta href="/projects">View all projects</ArrowCta>
        </div>
      </div>
    </section>
  )
}
