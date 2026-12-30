// Header navigation. Items with `children` render as a dropdown.
export interface NavItem {
  label: string
  href: string
  children?: { label: string; href: string }[]
}

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  {
    label: "Explore",
    href: "/#about",
    children: [
      { label: "About", href: "/#about" },
      { label: "Experience", href: "/#experience" },
      { label: "Skills", href: "/#skills" },
      { label: "Certifications", href: "/#certifications" },
      { label: "Education", href: "/#education" },
    ],
  },
]

export const headerCta = { label: "Get in touch", href: "#connect" } as const
