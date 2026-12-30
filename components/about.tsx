import { cn } from "@/lib/utils"
import { ArrowCta } from "@/components/cta"
import { SectionEyebrow } from "@/components/section-eyebrow"
import { about } from "@/data/about"

export function About() {
  return (
    <section id="about" className="px-4 sm:px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="space-y-6 animate-fade-in-up">
          <SectionEyebrow path="about" />
          <h2 className="section-title">{about.heading}</h2>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1fr_24rem] lg:gap-20">
          <div className="animate-fade-in-up stagger-2">
            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              {about.bio.map((paragraph, index) => (
                <p key={index} className="first:text-xl first:text-foreground sm:first:text-2xl sm:first:leading-snug">
                  {paragraph}
                </p>
              ))}
            </div>
            <ArrowCta href={about.cta.href} className="mt-10">
              {about.cta.label}
            </ArrowCta>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card/40 glass animate-fade-in-up stagger-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={about.portrait.src} alt={about.portrait.alt} className="aspect-[4/3] w-full object-cover object-[50%_30%]" />
            <dl className="divide-y divide-border px-6 py-2">
              {about.facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                  <dt className="capitalize text-muted-foreground">{fact.label}</dt>
                  <dd className={cn("text-right", fact.label === "status" && "text-primary")}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
