"use client"

import { useEffect, useRef } from "react"

// Simplified continent outlines as [lon, lat] pairs.
const LAND: number[][][] = [
  [[-166, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 72], [-82, 68], [-94, 60], [-82, 53], [-79, 60], [-70, 61], [-56, 52], [-66, 45], [-74, 40], [-81, 31], [-80, 25], [-84, 30], [-97, 27], [-97, 20], [-90, 21], [-87, 16], [-83, 10], [-78, 8], [-86, 12], [-96, 16], [-106, 22], [-114, 31], [-123, 39], [-125, 49], [-135, 58], [-150, 60], [-165, 55]],
  [[-78, 8], [-72, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -17], [-48, -27], [-57, -37], [-65, -42], [-68, -54], [-74, -50], [-73, -37], [-70, -19], [-81, -6], [-80, 1]],
  [[-46, 60], [-22, 70], [-20, 81], [-40, 83], [-68, 79], [-54, 70]],
  [[-10, 36], [-9, 43], [-1, 44], [-4, 48], [8, 54], [11, 57], [6, 59], [6, 63], [16, 69], [28, 71], [42, 67], [68, 69], [80, 73], [104, 77], [140, 73], [179, 69], [178, 63], [163, 60], [157, 52], [155, 60], [140, 58], [140, 49], [128, 41], [129, 35], [125, 39], [118, 38], [122, 30], [115, 23], [107, 20], [109, 12], [103, 10], [103, 2], [98, 9], [97, 17], [90, 22], [80, 15], [77, 8], [72, 20], [66, 25], [56, 27], [49, 30], [57, 24], [59, 21], [44, 13], [35, 28], [35, 36], [27, 37], [24, 38], [19, 42], [13, 45], [18, 40], [15, 38], [9, 44], [3, 42], [-2, 37]],
  [[-6, 35], [10, 37], [20, 31], [32, 31], [38, 19], [43, 11], [51, 11], [40, -4], [40, -15], [34, -25], [27, -34], [18, -34], [12, -17], [13, -5], [9, 4], [-8, 4], [-17, 14], [-16, 24]],
  [[114, -22], [122, -17], [131, -11], [137, -15], [142, -11], [146, -19], [153, -27], [150, -37], [140, -38], [131, -32], [115, -34]],
  [[-5, 50], [1, 51], [-2, 57], [-6, 58]],
  [[131, 32], [140, 36], [145, 44], [140, 42], [135, 35]],
  [[95, 5], [105, -5], [102, -4]],
  [[109, 1], [117, 6], [116, -4], [110, -3]],
  [[131, -1], [148, -7], [140, -8]],
  [[44, -16], [50, -15], [47, -25], [44, -23]],
  [[-180, -78], [-60, -73], [0, -70], [90, -66], [180, -72], [180, -90], [-180, -90]],
]

const SIZE = 260
const MAP_W = 720
const MAP_H = 360
const FRAME_MS = 1000 / 30

function inside(poly: number[][], x: number, y: number) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

// Horizontally periodic value-noise stand-in: layered sines, cheap and seamless.
function noise(u: number, v: number) {
  return (
    (Math.sin(u * 5 + Math.sin(v * 7) * 2) +
      Math.sin(u * 11 - v * 13 + Math.sin(u * 3) * 2) * 0.6 +
      Math.sin(u * 23 + v * 29 + Math.sin(v * 17) * 2) * 0.35) /
    1.95
  )
}

function buildMap() {
  const map = new Uint8ClampedArray(MAP_W * MAP_H * 3)
  for (let y = 0; y < MAP_H; y++) {
    const lat = 90 - (y / MAP_H) * 180
    for (let x = 0; x < MAP_W; x++) {
      const lon = (x / MAP_W) * 360 - 180
      const u = (lon * Math.PI) / 180
      const v = (lat * Math.PI) / 180
      const n = noise(u, v)
      // Jitter the lookup so the simplified coastlines read as natural.
      const wx = lon + Math.sin(v * 41 + u * 19) * 1.3
      const wy = lat + Math.sin(u * 37 - v * 23) * 1.3
      let c = [8, 34 + n * 6, 52 + n * 10]
      if (LAND.some((poly) => inside(poly, wx, wy))) {
        const dry = Math.max(0, 1 - Math.abs(Math.abs(lat) - 24) / 16)
        c = [58 + dry * 105 + n * 22, 98 + dry * 38 + n * 22, 46 + dry * 34 + n * 12]
        if (Math.abs(lat) > 64) c = [205, 220, 215]
      }
      const band = Math.sin(u * 3 + Math.sin(v * 5) * 2.5) + Math.sin(v * 9 + Math.sin(u * 2) * 1.8)
      const cloud = Math.max(0, band * 0.4 + noise(u, v) * 0.35 - 0.5) * 0.9
      for (let k = 0; k < 3; k++) map[(y * MAP_W + x) * 3 + k] = c[k] + (235 - c[k]) * Math.min(0.55, cloud)
    }
  }
  return map
}

export function HeroGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const map = buildMap()
    const image = ctx.createImageData(SIZE, SIZE)
    // Precompute the sphere projection once; each frame only shifts longitude.
    const pixels: { at: number; row: number; lon: number; light: number; alpha: number }[] = []
    const tilt = 0.25
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const px = ((x + 0.5) / SIZE) * 2 - 1
        const py = 1 - ((y + 0.5) / SIZE) * 2
        const d = Math.hypot(px, py)
        if (d >= 1) continue
        const pz = Math.sqrt(1 - d * d)
        const ry = py * Math.cos(tilt) + pz * Math.sin(tilt)
        const rz = pz * Math.cos(tilt) - py * Math.sin(tilt)
        const lat = Math.asin(Math.max(-1, Math.min(1, ry)))
        pixels.push({
          at: (y * SIZE + x) * 4,
          row: Math.min(MAP_H - 1, Math.floor((0.5 - lat / Math.PI) * MAP_H)) * MAP_W,
          lon: (Math.atan2(px, rz) / (2 * Math.PI)) * MAP_W,
          light: 0.22 + Math.max(0, -px * 0.35 + py * 0.45 + pz * 0.82) * 1.05,
          alpha: Math.min(1, (1 - d) * SIZE * 0.5) * 255,
        })
      }
    }

    const draw = (centerLon: number) => {
      const shift = ((centerLon + 180) / 360) * MAP_W
      for (const p of pixels) {
        const col = ((Math.floor(p.lon + shift) % MAP_W) + MAP_W) % MAP_W
        const m = (p.row + col) * 3
        image.data[p.at] = map[m] * p.light
        image.data[p.at + 1] = map[m + 1] * p.light
        image.data[p.at + 2] = map[m + 2] * p.light
        image.data[p.at + 3] = p.alpha
      }
      ctx.putImageData(image, 0, 0)
    }

    let lon = -75
    draw(lon)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let raf = 0
    let last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last < FRAME_MS) return
      lon += Math.min(t - last, 100) * 0.006
      last = t
      draw(lon)
    }
    // Only spin while the hero is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} width={SIZE} height={SIZE} className={className} />
}
