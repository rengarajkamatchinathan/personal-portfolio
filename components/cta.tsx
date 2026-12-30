import Link from "next/link"
import { ArrowUpRight, MoveRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface CtaProps {
  href: string
  children: React.ReactNode
  className?: string
}

// Solid button with a circled arrow — the main action in a section.
export function PrimaryCta({ href, children, className }: CtaProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center justify-center gap-3 rounded-xl bg-foreground py-3.5 pl-7 pr-6 text-base font-medium text-background transition-all duration-300 hover:shadow-[0_0_40px_-6px_var(--primary)] active:scale-[0.98]",
        className,
      )}
    >
      {children}
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background/10 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowUpRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  )
}

// Quiet text link with a long arrow.
export function ArrowCta({ href, children, className }: CtaProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-3 text-base font-medium text-muted-foreground transition-colors hover:text-foreground",
        className,
      )}
    >
      {children}
      <MoveRight className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-1.5" strokeWidth={1.5} />
    </Link>
  )
}
