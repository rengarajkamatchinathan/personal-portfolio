// Shared section label: outlined pill with a glowing offset edge, e.g. "• Experience"
export function SectionEyebrow({ path }: { path: string }) {
  return (
    <p className="eyebrow-pill">
      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      <span className="first-letter:uppercase">{path}</span>
    </p>
  )
}
