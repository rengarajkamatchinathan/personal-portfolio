/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    // Next 16.1.0's on-disk dev cache can go stale (seen after `next build`) and feed
    // globals.css to Tailwind with an empty filename → "Can't resolve 'tailwindcss'"
    // in an endless retry loop. Try removing this after upgrading Next.
    turbopackFileSystemCacheForDev: false,
  },
  env: {
    // Captured at build time → reflects the last deploy. The header's "last sync"
    // badge formats this relative to the visitor's current time. Updates itself on
    // every Vercel deploy (and every local `next dev` start) — no manual edits.
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
}

export default nextConfig
