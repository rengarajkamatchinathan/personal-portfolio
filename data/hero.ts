import { profile } from "./profile"

// Hero section content. The typed `roles` rotate on the line below `headlineLead`.
export const hero = {
  eyebrow: profile.role,
  headlineLead: "Passionate about",
  roles: ["innovating.", "reverse-engineering.", "building things.", "breaking things.", "shipping ideas."],
  description: `I'm ${profile.name}, a software engineer driven by curiosity. I build new things, and pull existing ones apart to understand how they work.`,
  ctas: {
    primary: { label: "View Projects", href: "#projects" },
    secondary: { label: "Introduction", href: "/introduction" },
  },
  // Names must exist in components/brand-glyph.tsx to get a logo.
  stack: {
    label: "Building with",
    items: ["Next.js", "FastAPI", "Python", "Docker"],
  },
  scrollLabel: "Scroll to explore",
} as const
