"use client"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ChevronDown, Github, Twitter, Linkedin, Code2, Instagram } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { ThemeChanger } from "./theme-changer"
import Link from "next/link"
import { profile } from "@/data/profile"
import { headerCta, navItems } from "@/data/navigation"
import { LastSync } from "@/components/last-sync"

const socialLinks = [
  { label: "GitHub", href: profile.github, icon: Github },
  { label: "X", href: profile.x, icon: Twitter },
  { label: "LinkedIn", href: profile.linkedin, icon: Linkedin },
  { label: "LeetCode", href: profile.leetcode, icon: Code2 },
  { label: "Instagram", href: profile.instagram, icon: Instagram },
]

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // The homepage hero is always dark, so the header sitting on it is too.
  const onHero = pathname === "/" && !isScrolled && !isMobileMenuOpen

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  useEffect(() => {
    let raf = 0
    // rAF-throttled: writes the fill/tip styles straight to the DOM so the header
    // never re-renders on scroll. setIsScrolled only flips at the threshold, so React
    // bails on the unchanged frames.
    const update = () => {
      raf = 0
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 20)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(Math.max(scrollTop / max, 0), 1) : 0
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    update() // set the initial state on mount
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 text-foreground transition-all duration-500",
        onHero && "stage-dark",
        isScrolled || isMobileMenuOpen ? "border-b border-border/50 bg-background/80 backdrop-blur-xl shadow-sm" : "bg-transparent",
      )}
    >
      <div className="px-4 py-4 sm:px-6 [&>*]:mx-auto [&>*]:max-w-7xl">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link href="/" aria-label={`${profile.brand} — home`} className="group flex items-center gap-3">
              <svg viewBox="0 0 40 40" className="h-9 w-9 transition-transform duration-500 group-hover:rotate-90" fill="currentColor" aria-hidden="true">
                <path d="M20 0C21.5 0 24 11 26.5 13.5S40 18.5 40 20S29 24 26.5 26.5S21.5 40 20 40S16 29 13.5 26.5S0 21.5 0 20S11 16 13.5 13.5S18.5 0 20 0Z" />
              </svg>
              <span className="text-base font-medium tracking-tight">{profile.brand}</span>
            </Link>

            {/* Desktop Navigation */}
            <ul className="hidden items-center gap-8 md:flex">
              {navItems.map((item) => (
                <li key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={!item.children && isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 py-2 text-base font-medium transition-colors hover:text-primary",
                      !item.children && isActive(item.href) ? "text-foreground" : "text-foreground/75",
                    )}
                  >
                    {item.label}
                    {item.children && (
                      <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" />
                    )}
                  </Link>
                  {item.children && (
                    <div className="invisible absolute -left-4 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <ul className="w-48 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link
                              href={child.href}
                              className="block rounded-xl px-3 py-2 text-sm transition-colors hover:bg-primary/10 hover:text-primary"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 whitespace-nowrap text-xs text-muted-foreground lg:flex">
              <LastSync />
            </div>
            <div className="hidden items-center gap-1 md:flex">
              <ThemeChanger />
              <ThemeToggle />
            </div>
            <a
              href={headerCta.href}
              className="hidden rounded-xl border border-foreground/20 bg-foreground/10 px-6 py-3 text-base font-medium backdrop-blur-md transition-colors hover:border-primary/60 hover:bg-primary/20 md:block"
            >
              {headerCta.label}
            </a>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card/50 md:hidden transition-colors hover:bg-secondary"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              <div className="flex flex-col gap-1.5 w-5">
                <span
                  className={cn(
                    "h-0.5 bg-foreground transition-all duration-300 origin-center",
                    isMobileMenuOpen ? "w-5 translate-y-2 rotate-45" : "w-5",
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 w-3.5 bg-foreground transition-all duration-300",
                    isMobileMenuOpen && "opacity-0 translate-x-2",
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 bg-foreground transition-all duration-300 origin-center",
                    isMobileMenuOpen ? "w-5 -translate-y-2 -rotate-45" : "w-5",
                  )}
                />
              </div>
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div
          className={cn(
            "transition-all duration-400 md:hidden",
            isMobileMenuOpen ? "visible max-h-[32rem] opacity-100 pt-4" : "invisible max-h-0 overflow-hidden opacity-0",
          )}
        >
          <div className="flex flex-col gap-1 border-t border-border/50 pt-4">
            {navItems.map((item, index) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-4 py-3.5 text-base font-medium text-muted-foreground transition-all duration-200 active:bg-secondary hover:text-foreground hover:bg-secondary/50"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-4 flex items-center gap-2 border-t border-border/50 pt-4 px-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border/50 text-muted-foreground transition-colors active:bg-secondary hover:border-primary/50 hover:text-primary hover:bg-primary/10"
                >
                  <link.icon className="h-4 w-4" />
                </a>
              ))}
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border/50">
                <ThemeChanger />
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border/50">
                <ThemeToggle />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2.5 px-4 py-3 text-xs text-muted-foreground bg-secondary/30 rounded-lg mx-4 mb-2">
              <LastSync />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll progress — gradient line that grows left→right along the bottom edge.
          Driven imperatively in the scroll effect above. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-primary to-accent"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </header>
  )
}
