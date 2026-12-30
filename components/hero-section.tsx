"use client"

import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"
import { BrandGlyph } from "@/components/brand-glyph"
import { ArrowCta, PrimaryCta } from "@/components/cta"
import { HeroArt } from "@/components/hero-art"
import { SectionEyebrow } from "@/components/section-eyebrow"
import { hero } from "@/data/hero"

const TYPE_MS = 90
const DELETE_MS = 45
const HOLD_MS = 2200

// Types and deletes each role in turn; stays on the first with reduced motion.
function useTypedRole() {
  const [role, setRole] = useState(0)
  const [length, setLength] = useState<number>(hero.roles[0].length)
  const [deleting, setDeleting] = useState(false)
  const text = hero.roles[role]

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const atEnd = !deleting && length === text.length
    const timeout = setTimeout(
      () => {
        if (atEnd) setDeleting(true)
        else if (!deleting) setLength(length + 1)
        else if (length > 0) setLength(length - 1)
        else {
          setDeleting(false)
          setRole((role + 1) % hero.roles.length)
        }
      },
      atEnd ? HOLD_MS : deleting ? DELETE_MS : TYPE_MS,
    )
    return () => clearTimeout(timeout)
  }, [role, length, deleting, text])

  return text.slice(0, length)
}

export function HeroSection() {
  const typed = useTypedRole()

  return (
    <section className="stage-dark relative flex min-h-svh flex-col overflow-hidden px-4 pb-8 pt-32 sm:px-6 lg:pt-36">
      <HeroArt />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center">
        <div className="animate-fade-in-up">
          <SectionEyebrow path={hero.eyebrow} />
          <h1 className="hero-title mt-8">
            <span className="hero-title-fade">{hero.headlineLead}</span>
            <span className="sr-only"> {hero.roles[0]}</span>
            <span aria-hidden="true" className="typing-cursor block whitespace-nowrap">
              {typed}
            </span>
          </h1>
        </div>

        <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground animate-fade-in-up stagger-2">
          {hero.description}
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-5 animate-fade-in-up stagger-3">
          <PrimaryCta href={hero.ctas.primary.href}>{hero.ctas.primary.label}</PrimaryCta>
          <ArrowCta href={hero.ctas.secondary.href}>{hero.ctas.secondary.label}</ArrowCta>
        </div>

        <div className="mt-14 max-w-2xl animate-fade-in-up stagger-4 lg:mt-20">
          <div className="flex items-center gap-6 text-sm uppercase tracking-wide text-muted-foreground">
            <span className="shrink-0">{hero.stack.label}</span>
            <span className="h-px flex-1 bg-foreground/30" />
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-10 gap-y-4 text-lg text-muted-foreground">
            {hero.stack.items.map((name) => (
              <li key={name} className="flex items-center gap-2.5 [&_svg]:h-5 [&_svg]:w-5">
                <BrandGlyph name={name} />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#about"
        className="relative mx-auto mt-10 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
      >
        {hero.scrollLabel}
        <ChevronDown className="h-4 w-4 animate-bounce text-primary motion-reduce:animate-none" />
      </a>
    </section>
  )
}
