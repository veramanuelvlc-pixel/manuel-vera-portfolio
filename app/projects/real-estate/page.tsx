"use client"
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts"
import data from "@/public/data/real_estate.json"
import { fmt } from "@/lib/format"
import { useLocale } from "@/lib/locale-context"
import { ThemeProvider } from "@/lib/theme-context"
import { AXIS, ChartCard, ChartRow, DashPage, DataTable, ShareCard, StatStrip, TipBox } from "@/components/dashboard/dash-kit"

const labels = {
  es: {
    back: "Proyectos",
    context: "Alquiler turístico en Madrid, ocho barrios. Datos de muestra.",
    title: (a: string) => `Un anuncio en ${a} es el que más ingresa`,
    summary: (income: string, avg: string, price: string, fullest: string, occ: string, fullPrice: string) =>
      `Son ${income} al mes, contra ${avg} de media, y lo consigue por precio: ${price} por noche. El barrio que más se llena es ${fullest}, con ${occ} de ocupación a ${fullPrice}.`,
    stats: {
      income: ["Ingreso por anuncio", "Estimado al mes"],
      price: ["Precio medio", "Por noche"],
      occ: ["Ocupación", "Media de los anuncios"],
      rating: ["Valoración", "Media, sobre 5"],
    },
    notes: {
      income: (v: string) => `${v} entre todos`,
      price: (a: string, b: string) => `De ${a} a ${b} según el barrio`,
      occ: (a: string, b: string) => `De ${a} a ${b} según el barrio`,
      rating: (p: string) => `${p} son superanfitriones`,
    },
    chart: "Precio y ocupación por barrio",
    chartAlt: "Precio medio por noche y ocupación media de los ocho barrios",
    x: "Precio por noche",
    y: "Ocupación",
    perListing: "al mes por anuncio",
    rooms: "Ingreso por tipo de anuncio",
    roomNames: { "Entire home/apt": "Piso completo", "Private room": "Habitación privada", "Shared room": "Habitación compartida" } as Record<string, string>,
    listings: (n: string) => `${n} anuncios`,
    roomsNote: (x: string) => `Un piso completo ingresa ${x} veces lo que una habitación privada.`,
    areas: "Barrios",
    areasHint: "De mayor a menor ingreso por anuncio.",
    areaCols: ["Barrio", "Ingreso por anuncio", "Precio", "Ocupación", "Anuncios", "Ingreso total", "Valoración"],
    best: "Mayor ingreso",
    top: "Anuncios con más ingresos",
    topHint: (n: number, a: string) => `Los diez primeros. ${n} están en ${a}.`,
    topCols: ["Barrio", "Tipo", "Precio", "Ocupación", "Ingreso al mes", "Valoración"],
  },
  en: {
    back: "Projects",
    context: "Short-term rentals in Madrid, eight areas. Sample data.",
    title: (a: string) => `A listing in ${a} earns the most`,
    summary: (income: string, avg: string, price: string, fullest: string, occ: string, fullPrice: string) =>
      `It makes ${income} a month, against an average of ${avg}, and it gets there on price: ${price} a night. The area that fills up most is ${fullest}, at ${occ} occupancy and ${fullPrice}.`,
    stats: {
      income: ["Income per listing", "Estimated per month"],
      price: ["Average price", "Per night"],
      occ: ["Occupancy", "Average across listings"],
      rating: ["Rating", "Average, out of 5"],
    },
    notes: {
      income: (v: string) => `${v} across all of them`,
      price: (a: string, b: string) => `From ${a} to ${b} by area`,
      occ: (a: string, b: string) => `From ${a} to ${b} by area`,
      rating: (p: string) => `${p} are superhosts`,
    },
    chart: "Price and occupancy by area",
    chartAlt: "Average nightly price and average occupancy for the eight areas",
    x: "Price per night",
    y: "Occupancy",
    perListing: "a month per listing",
    rooms: "Income by listing type",
    roomNames: { "Entire home/apt": "Entire home", "Private room": "Private room", "Shared room": "Shared room" } as Record<string, string>,
    listings: (n: string) => `${n} listings`,
    roomsNote: (x: string) => `An entire home earns ${x} times what a private room does.`,
    areas: "Areas",
    areasHint: "From highest to lowest income per listing.",
    areaCols: ["Area", "Income per listing", "Price", "Occupancy", "Listings", "Total income", "Rating"],
    best: "Highest income",
    top: "Listings with the most income",
    topHint: (n: number, a: string) => `The top ten. ${n} are in ${a}.`,
    topCols: ["Area", "Type", "Price", "Occupancy", "Monthly income", "Rating"],
  },
}

const t = data.totals
const areas = data.by_neighborhood
  .map((n) => ({ ...n, income: n.est_revenue / n.listings }))
  .sort((a, b) => b.income - a.income)
const best = areas[0]
type Area = (typeof areas)[number]
const fullest = [...areas].sort((a, b) => b.occupancy - a.occupancy)[0]
const rooms = data.by_room_type.map((r) => ({ ...r, income: r.est_revenue / r.listings })).sort((a, b) => b.income - a.income)
const range = (read: (a: Area) => number) => [Math.min(...areas.map(read)), Math.max(...areas.map(read))] as const

/** Dot with its area named above it, so the chart needs no legend. */
function AreaDot({ cx = 0, cy = 0, payload }: { cx?: number; cy?: number; payload?: Area }) {
  const lead = payload?.neighborhood === best.neighborhood
  return (
    <g>
      <circle cx={cx} cy={cy} r={lead ? 7 : 5} fill={lead ? "var(--accent-dash)" : "var(--quiet)"} />
      <text x={cx} y={cy - 13} textAnchor="middle" fontSize={12} fontWeight={lead ? 500 : 400} fill={lead ? "var(--txt)" : "var(--txt2)"}>
        {payload?.neighborhood}
      </text>
    </g>
  )
}

export default function RealEstateDashboard() {
  return (
    <ThemeProvider>
      <RealEstateInner />
    </ThemeProvider>
  )
}

function RealEstateInner() {
  const { locale } = useLocale()
  const m = labels[locale]
  const f = fmt(locale)
  const eur = (v: number) => f.money(v, "EUR")
  const [minPrice, maxPrice] = range((a) => a.avg_price)
  const [minOcc, maxOcc] = range((a) => a.occupancy)
  const perListing = t.est_monthly_revenue / t.listings

  return (
    <DashPage
      back={m.back}
      context={m.context}
      title={m.title(best.neighborhood)}
      summary={m.summary(eur(best.income), eur(perListing), eur(best.avg_price), fullest.neighborhood, f.pct(fullest.occupancy), eur(fullest.avg_price))}
    >
      <StatStrip
        items={[
          { key: "income", value: eur(perListing), note: m.notes.income(f.compact(t.est_monthly_revenue, "EUR")) },
          { key: "price", value: eur(t.avg_price), note: m.notes.price(eur(minPrice), eur(maxPrice)) },
          { key: "occ", value: f.pct(t.avg_occupancy), note: m.notes.occ(f.pct(minOcc), f.pct(maxOcc)) },
          { key: "rating", value: f.n(t.avg_rating, 2), note: m.notes.rating(f.pct(t.superhost_rate, 0)) },
        ].map((s) => {
          const [label, scope] = m.stats[s.key as keyof typeof m.stats]
          return { ...s, label, scope }
        })}
      />

      <ChartRow>
        <ChartCard title={m.chart} alt={m.chartAlt}>
          <div className="flex h-full flex-col text-xs text-[var(--txt3)]">
            <p>{m.y}</p>
            <div className="min-h-0 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--grid)" />
                  <XAxis type="number" dataKey="avg_price" domain={[60, 130]} ticks={[60, 80, 100, 120]} tickFormatter={eur} {...AXIS} tickMargin={10} />
                  <YAxis type="number" dataKey="occupancy" domain={[60, 80]} ticks={[60, 65, 70, 75, 80]} tickFormatter={(v: number) => f.pct(v, 0)} {...AXIS} width={40} />
                  <Tooltip
                    cursor={false}
                    content={({ active, payload }) => {
                      const a = payload?.[0]?.payload as Area | undefined
                      if (!active || !a) return null
                      return (
                        <TipBox label={a.neighborhood}>
                          <p className="text-sm font-medium tabular-nums">{eur(a.income)} {m.perListing}</p>
                          <p className="text-xs tabular-nums text-[var(--txt2)]">{eur(a.avg_price)}, {f.pct(a.occupancy)}</p>
                        </TipBox>
                      )
                    }}
                  />
                  <Scatter data={areas} shape={AreaDot} isAnimationActive={false} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="pt-1 text-right">{m.x}</p>
          </div>
        </ChartCard>

        <ShareCard
          title={m.rooms}
          items={rooms.map((r) => ({
            key: r.room_type,
            label: m.roomNames[r.room_type],
            left: eur(r.income),
            right: m.listings(f.n(r.listings)),
            share: (r.income / rooms[0].income) * 100,
          }))}
          note={m.roomsNote(f.n(rooms[0].income / rooms[1].income, 1))}
        />
      </ChartRow>

      <DataTable
        id="areas-h"
        title={m.areas}
        hint={m.areasHint}
        cols={m.areaCols}
        groups={[
          areas.map((a) => ({
            key: a.neighborhood,
            cells: [a.neighborhood, eur(a.income), eur(a.avg_price), f.pct(a.occupancy), f.n(a.listings), eur(a.est_revenue), f.n(a.avg_rating, 2)],
            tag: a === best ? m.best : undefined,
            accent: a === best ? 1 : undefined,
          })),
        ]}
      />
      <DataTable
        id="top-h"
        title={m.top}
        hint={m.topHint(data.top_listings.filter((l) => l.neighborhood === best.neighborhood).length, best.neighborhood)}
        cols={m.topCols}
        text={[0, 1]}
        groups={[
          data.top_listings.map((l, i) => ({
            key: String(i),
            cells: [l.neighborhood, m.roomNames[l.room_type], eur(l.price), f.pct(l.occupancy), eur(l.est_revenue), f.n(l.rating, 2)],
          })),
        ]}
      />
    </DashPage>
  )
}
