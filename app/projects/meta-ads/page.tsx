"use client"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import metaAds from "@/public/data/meta_ads.json"
import { useLocale } from "@/lib/locale-context"
import { fmt } from "@/lib/format"
import { ThemeProvider } from "@/lib/theme-context"
import { AXIS, ChartCard, ChartRow, ChartTooltip, DashPage, DataTable, ShareCard, StatStrip } from "@/components/dashboard/dash-kit"

const labels = {
  es: {
    back: "Proyectos",
    context: "Meta Ads, 1 de enero a 31 de marzo de 2024. Datos de muestra.",
    title: (a: string) => `${a} trae el lead más barato`,
    summary: (best: string, other: string, rival: string, won: number, total: number) =>
      `Cada lead cuesta ${best}, contra ${other} de ${rival}. La diferencia es corta: tuvo el costo más bajo en ${won} de ${total} semanas.`,
    stats: {
      cpl: ["Costo por lead", "Campaña de leads"],
      leads: ["Leads", "Campaña de leads"],
      roas: ["ROAS", "Campaña de compra directa"],
      spend: ["Inversión", "Las tres campañas"],
    },
    change: "Cambio: últimas 4 semanas vs las 4 anteriores",
    chart: "Costo por lead, por semana",
    chartAlt: (a: string, b: string) => `Costo por lead semanal de ${a} y ${b} durante trece semanas`,
    weekOf: "Semana del",
    split: "En qué se fue la inversión",
    noResult: (v: string) => `La campaña de tráfico gastó ${v} y no registra leads ni ventas. Es la primera a revisar.`,
    table: "Campañas y audiencias",
    tableHint: "Dentro de cada campaña, de menor a mayor costo por resultado.",
    cols: ["Campaña y audiencia", "Inversión", "CTR", "Resultados", "Costo por resultado", "ROAS"],
    results: { leads: "leads", purchases: "compras", clicks: "clics" },
    cheapest: "Lead más barato",
  },
  en: {
    back: "Projects",
    context: "Meta Ads, January 1 to March 31, 2024. Sample data.",
    title: (a: string) => `${a} brings the cheapest lead`,
    summary: (best: string, other: string, rival: string, won: number, total: number) =>
      `Each lead costs ${best}, against ${other} for ${rival}. The gap is narrow: it had the lower cost in ${won} of ${total} weeks.`,
    stats: {
      cpl: ["Cost per lead", "Lead campaign"],
      leads: ["Leads", "Lead campaign"],
      roas: ["ROAS", "Direct purchase campaign"],
      spend: ["Spend", "All three campaigns"],
    },
    change: "Change: last 4 weeks vs the previous 4",
    chart: "Cost per lead by week",
    chartAlt: (a: string, b: string) => `Weekly cost per lead for ${a} and ${b} over thirteen weeks`,
    weekOf: "Week of",
    split: "Where the spend went",
    noResult: (v: string) => `The traffic campaign spent ${v} with no recorded leads or sales. It is the first one to review.`,
    table: "Campaigns and audiences",
    tableHint: "Within each campaign, from lowest to highest cost per result.",
    cols: ["Campaign and audience", "Spend", "CTR", "Results", "Cost per result", "ROAS"],
    results: { leads: "leads", purchases: "purchases", clicks: "clicks" },
    cheapest: "Cheapest lead",
  },
}

/** Display names; the export's own names carry prefixes and no accents. */
const NAMES: Record<string, { es: string; en: string }> = {
  camp_001: { es: "Leads, formulario de contacto", en: "Leads, contact form" },
  camp_002: { es: "Tráfico, artículos del blog", en: "Traffic, blog posts" },
  camp_003: { es: "Conversión, compra directa", en: "Conversion, direct purchase" },
  adset_001: { es: "Interés Legal 25-45", en: "Legal Interest 25-45" },
  adset_002: { es: "Lookalike Clientes", en: "Customer Lookalike" },
  adset_003: { es: "Visitantes de la web", en: "Website visitors" },
  adset_004: { es: "Compradores previos", en: "Past buyers" },
  adset_005: { es: "Interés en el producto", en: "Product interest" },
}

// ── Figures. Each rate is read on the campaign it belongs to, never on blended spend.
type Adset = (typeof metaAds.by_adset)[number]
type ResultKey = "leads" | "purchases" | "clicks"

const adsetsOf = (campaignName: string) => metaAds.by_adset.filter((a) => a.campaign_name === campaignName)
const resultKey = (r: { leads: number; purchases: number }): ResultKey =>
  r.leads > 0 ? "leads" : r.purchases > 0 ? "purchases" : "clicks"
const costPerResult = (r: { spend: number; leads: number; purchases: number; clicks: number }) => r.spend / r[resultKey(r)]
const byCost = (a: Adset, b: Adset) => costPerResult(a) - costPerResult(b)

const leadCampaign = metaAds.by_campaign.find((c) => c.leads > 0)!
const salesCampaign = metaAds.by_campaign.find((c) => c.purchases > 0)!
const trafficCampaign = metaAds.by_campaign.find((c) => c.leads === 0 && c.purchases === 0)!
const [best, rival] = adsetsOf(leadCampaign.campaign_name).sort(byCost)

const weeks = [...new Set(metaAds.by_week_adset.map((w) => w.week))].sort()
const cplIn = (week: string, adsetId: string) => {
  const w = metaAds.by_week_adset.find((x) => x.week === week && x.adset_id === adsetId)!
  return w.spend / w.leads
}
const weekly = weeks.map((week) => ({ week, best: cplIn(week, best.adset_id), rival: cplIn(week, rival.adset_id) }))
const weeksWon = weekly.filter((w) => w.best < w.rival).length

/** Sums some ad sets over a run of weeks. */
function sum(from: number, to: number | undefined, adsets: Adset[]) {
  const span = new Set(weeks.slice(from, to))
  const ids = new Set(adsets.map((a) => a.adset_id))
  return metaAds.by_week_adset
    .filter((w) => span.has(w.week) && ids.has(w.adset_id))
    .reduce((t, w) => ({ spend: t.spend + w.spend, leads: t.leads + w.leads, revenue: t.revenue + w.revenue }), { spend: 0, leads: 0, revenue: 0 })
}
type Sum = ReturnType<typeof sum>
function change(adsets: Adset[], read: (s: Sum) => number) {
  const before = read(sum(-8, -4, adsets))
  return (read(sum(-4, undefined, adsets)) / before - 1) * 100
}
const leadSets = adsetsOf(leadCampaign.campaign_name)
const salesSets = adsetsOf(salesCampaign.campaign_name)
const changes = {
  cpl: change(leadSets, (s) => s.spend / s.leads),
  leads: change(leadSets, (s) => s.leads),
  roas: change(salesSets, (s) => s.revenue / s.spend),
  spend: change(metaAds.by_adset, (s) => s.spend),
}

const campaignsBySpend = [...metaAds.by_campaign].sort((a, b) => b.spend - a.spend)

export default function MetaAdsDashboard() {
  return (
    <ThemeProvider>
      <MetaAdsInner />
    </ThemeProvider>
  )
}

function MetaAdsInner() {
  const { locale } = useLocale()
  const m = labels[locale]
  const f = fmt(locale)
  const usd2 = (v: number) => f.money(v, "USD", 2)
  const name = (id: string) => NAMES[id][locale]
  const signed = (v: number) => (v >= 0 ? "+" : "−") + f.pct(Math.abs(v))
  // Under 1% either way is noise, so it stays neutral.
  const tone = (v: number, lowerIsBetter = false) =>
    Math.abs(v) < 1 ? undefined : v < 0 === lowerIsBetter ? "text-[var(--good)]" : "text-[var(--bad)]"

  const stat = (key: keyof typeof changes, value: string, tone?: string) => {
    const [label, scope] = m.stats[key]
    return { key, label, scope, value, note: signed(changes[key]), tone }
  }

  return (
    <DashPage
      back={m.back}
      context={m.context}
      title={m.title(name(best.adset_id))}
      summary={m.summary(usd2(best.cpl), usd2(rival.cpl), name(rival.adset_id), weeksWon, weeks.length)}
    >
      <StatStrip
        items={[
          stat("cpl", usd2(leadCampaign.cpl), tone(changes.cpl, true)),
          stat("leads", f.n(leadCampaign.leads), tone(changes.leads)),
          stat("roas", f.n(salesCampaign.roas, 2) + "×", tone(changes.roas)),
          // More spend is neither good nor bad by itself.
          stat("spend", f.money(metaAds.totals.spend)),
        ]}
        caption={m.change}
      />

      <ChartRow>
        <ChartCard
          title={m.chart}
          alt={m.chartAlt(name(best.adset_id), name(rival.adset_id))}
          legend={[{ label: name(best.adset_id), accent: true }, { label: name(rival.adset_id) }]}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weekly} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="week" tickFormatter={f.day} {...AXIS} tickMargin={10} interval="equidistantPreserveStart" minTickGap={28} />
              <YAxis domain={[4, 8]} ticks={[4, 5, 6, 7, 8]} tickFormatter={(v: number) => f.money(v)} {...AXIS} width={32} />
              <Tooltip
                cursor={{ stroke: "var(--txt3)", strokeWidth: 1 }}
                content={({ active, payload, label }) => (
                  <ChartTooltip active={active} payload={payload as never} label={label ? `${m.weekOf} ${f.day(String(label))}` : ""} format={usd2} />
                )}
              />
              <Line dataKey="rival" name={name(rival.adset_id)} type="monotone" stroke="var(--quiet)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              <Line dataKey="best" name={name(best.adset_id)} type="monotone" stroke="var(--accent-dash)" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ShareCard
          title={m.split}
          items={campaignsBySpend.map((camp) => {
            const share = (camp.spend / metaAds.totals.spend) * 100
            return { key: camp.campaign_id, label: name(camp.campaign_id), left: f.money(camp.spend), right: f.pct(share), share }
          })}
          note={m.noResult(f.money(trafficCampaign.spend))}
        />
      </ChartRow>

      <DataTable
        id="table-h"
        title={m.table}
        hint={m.tableHint}
        cols={m.cols}
        groups={[leadCampaign, salesCampaign, trafficCampaign].map((camp) =>
          [
            { id: camp.campaign_id, row: camp, head: true },
            ...adsetsOf(camp.campaign_name).sort(byCost).map((a) => ({ id: a.adset_id, row: a, head: false })),
          ].map(({ id, row, head }) => {
            const key = resultKey(row)
            const lead = id === best.adset_id
            return {
              key: id,
              level: head ? ("head" as const) : ("child" as const),
              cells: [
                name(id),
                f.money(row.spend),
                f.pct(row.ctr, 2),
                `${f.n(row[key])} ${m.results[key]}`,
                usd2(costPerResult(row)),
                row.revenue > 0 ? f.n(row.revenue / row.spend, 2) + "×" : "–",
              ],
              tag: lead ? m.cheapest : undefined,
              accent: lead ? 4 : undefined,
            }
          }),
        )}
      />
    </DashPage>
  )
}
