import metaAds from "@/public/data/meta_ads.json"

const W = 1440
const H = 360
const POINTS = 13
const STRANDS = 14

type Day = (typeof metaAds.by_day)[number]

/** Averages the 91 days into a few points between 0 and 1, so the line flows. */
function series(key: "spend" | "clicks" | "revenue") {
  const days: Day[] = metaAds.by_day
  const size = days.length / POINTS
  const avg = Array.from({ length: POINTS }, (_, i) => {
    const slice = days.slice(Math.floor(i * size), Math.floor((i + 1) * size))
    return slice.reduce((sum, d) => sum + d[key], 0) / slice.length
  })
  const min = Math.min(...avg)
  const max = Math.max(...avg)
  return avg.map((v) => (v - min) / (max - min))
}

/** Smooth path through the points (Catmull-Rom as cubic Béziers). */
function path(ys: number[]) {
  const x = (i: number) => (i / (ys.length - 1)) * W
  const y = (i: number) => ys[Math.max(0, Math.min(ys.length - 1, i))]
  const n = (v: number) => v.toFixed(0)
  let d = `M0 ${n(ys[0])}`
  for (let i = 0; i < ys.length - 1; i++) {
    const third = W / (ys.length - 1) / 3
    d += `C${n(x(i) + third)} ${n(y(i) + (y(i + 1) - y(i - 1)) / 6)} ${n(x(i + 1) - third)} ${n(y(i + 1) - (y(i + 2) - y(i)) / 6)} ${n(x(i + 1))} ${n(y(i + 1))}`
  }
  return d
}

// Each metric is a ribbon: strands that share its shape and fan in and out.
const RIBBONS = [
  { data: series("spend"), base: 250, amp: 90, turn: 0 },
  { data: series("revenue"), base: 215, amp: 110, turn: 2 },
  { data: series("clicks"), base: 285, amp: 70, turn: 4 },
].map(({ data, base, amp, turn }) =>
  Array.from({ length: STRANDS }, (_, s) => {
    const offset = s / (STRANDS - 1) - 0.5
    return path(data.map((v, i) => base - v * amp + offset * 70 * Math.sin((i / (POINTS - 1)) * Math.PI * 2 + turn)))
  }),
)

/** The page's ornament is the subject's own data: ribbons of light shaped by
 *  the Meta Ads dataset's spend, revenue and clicks. Decorative. */
export function DataWave({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden
      className={`mv-wave pointer-events-none mix-blend-screen ${className}`}
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2={W}>
          <stop offset="0" stopColor="#86e0a0" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#f3d36b" />
          <stop offset="0.65" stopColor="#ff8a76" />
          <stop offset="1" stopColor="#ff92b0" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth="1">
        {RIBBONS.flatMap((strands, r) =>
          strands.map((d, s) => (
            <path key={`${r}-${s}`} d={d} vectorEffect="non-scaling-stroke" opacity={0.16 + (s / STRANDS) * 0.34} />
          )),
        )}
      </g>
    </svg>
  )
}
