"use client"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import data from "@/public/data/email.json"
import { fmt } from "@/lib/format"
import { useLocale } from "@/lib/locale-context"
import { ThemeProvider } from "@/lib/theme-context"
import { AXIS, ChartCard, ChartRow, ChartTooltip, DashPage, DataTable, ShareCard, StatStrip } from "@/components/dashboard/dash-kit"

const labels = {
  es: {
    back: "Proyectos",
    context: "Email marketing, 1 de enero a 24 de marzo de 2024. Datos de muestra.",
    title: (type: string, p: string) => `${type} genera el ${p} de los ingresos`,
    summary: (n: number, total: number, open: string, opener: string, openerOpen: string, one: string) =>
      `Lo logra con ${n} de ${total} campañas, y sin ser el que más se abre: ${open} de apertura contra ${openerOpen} de ${opener}. Ojo, una sola campaña aportó el ${one} del total.`,
    stats: {
      revenue: ["Ingresos atribuidos", "Todas las campañas"],
      rpe: ["Ingreso por correo", "Por correo entregado"],
      open: ["Apertura", "Sobre entregados"],
      conv: ["Compra tras el clic", "Pedidos sobre clics"],
    },
    notes: {
      revenue: (n: string) => `${n} pedidos`,
      rpe: (n: string) => `${n} correos entregados`,
      open: (p: string) => `${p} hace clic`,
      conv: (p: string) => `${p} se da de baja`,
    },
    chart: "Ingresos por semana",
    chartAlt: (type: string) => `Ingresos semanales, ${type} frente al resto de correos`,
    rest: "Resto de correos",
    weekOf: "Semana del",
    types: "Ingreso por correo entregado",
    typesNote: (a: string, b: string, x: string) => `Un correo de ${a} rinde ${x} veces lo que uno de ${b}.`,
    left: (n: string, p: string) => `${n} (${p})`,
    tests: "Tests A/B de asunto",
    testsHint: "Gana el asunto que más vende, no el que más se abre.",
    testCols: ["Asunto", "Apertura", "Clics", "Ingresos"],
    won: (p: string) => `Ganó, +${p}`,
    wonLess: (p: string) => `Ganó con menos aperturas, +${p}`,
    perVariant: (n: string) => `${n} envíos por asunto`,
    campaigns: "Campañas con más ingresos",
    campaignsHint: (n: number) => `Las diez primeras de ${n}.`,
    campCols: ["Campaña", "Tipo", "Enviados", "Apertura", "Clics", "Ingresos"],
  },
  en: {
    back: "Projects",
    context: "Email marketing, January 1 to March 24, 2024. Sample data.",
    title: (type: string, p: string) => `${type} emails generate ${p} of revenue`,
    summary: (n: number, total: number, open: string, opener: string, openerOpen: string, one: string) =>
      `They do it with ${n} of ${total} campaigns, and without being the most opened: a ${open} open rate against ${openerOpen} for ${opener}. Note that a single campaign brought in ${one} of the total.`,
    stats: {
      revenue: ["Attributed revenue", "All campaigns"],
      rpe: ["Revenue per email", "Per delivered email"],
      open: ["Open rate", "Of delivered"],
      conv: ["Purchase after click", "Orders over clicks"],
    },
    notes: {
      revenue: (n: string) => `${n} orders`,
      rpe: (n: string) => `${n} emails delivered`,
      open: (p: string) => `${p} click`,
      conv: (p: string) => `${p} unsubscribe`,
    },
    chart: "Revenue by week",
    chartAlt: (type: string) => `Weekly revenue, ${type} against all other emails`,
    rest: "Other emails",
    weekOf: "Week of",
    types: "Revenue per delivered email",
    typesNote: (a: string, b: string, x: string) => `One ${a} email earns ${x} times what one ${b} email does.`,
    left: (n: string, p: string) => `${n} (${p})`,
    tests: "Subject line A/B tests",
    testsHint: "The winner is the subject that sells more, not the one opened more.",
    testCols: ["Subject", "Open rate", "Clicks", "Revenue"],
    won: (p: string) => `Won, +${p}`,
    wonLess: (p: string) => `Won with fewer opens, +${p}`,
    perVariant: (n: string) => `${n} sends per subject`,
    campaigns: "Campaigns with the most revenue",
    campaignsHint: (n: number) => `The top ten of ${n}.`,
    campCols: ["Campaign", "Type", "Sent", "Open rate", "Clicks", "Revenue"],
  },
}

const TYPES: Record<string, { es: string; en: string }> = {
  "Abandoned Cart": { es: "Carrito abandonado", en: "Abandoned cart" },
  Welcome: { es: "Bienvenida", en: "Welcome" },
  Promo: { es: "Promoción", en: "Promo" },
  Newsletter: { es: "Newsletter", en: "Newsletter" },
  "Win-back": { es: "Reactivación", en: "Win-back" },
}
const TESTS: Record<string, { es: string; en: string }> = {
  "Asunto Promo": { es: "Asunto de promoción", en: "Promo subject" },
  Personalización: { es: "Personalización", en: "Personalization" },
  "Urgencia Carrito": { es: "Urgencia en el carrito", en: "Cart urgency" },
  "Emoji Asunto": { es: "Emoji en el asunto", en: "Emoji in the subject" },
  "Win-back Oferta": { es: "Oferta de reactivación", en: "Win-back offer" },
}

const t = data.totals
const openRate = (x: { opens: number; delivered: number }) => (x.opens / x.delivered) * 100
const types = data.by_type
  .map((x) => ({ ...x, rpe: x.revenue / x.delivered, share: (x.revenue / t.revenue) * 100 }))
  .sort((a, b) => b.rpe - a.rpe)
const top = [...types].sort((a, b) => b.revenue - a.revenue)[0]
const mostOpened = [...types].sort((a, b) => openRate(b) - openRate(a))[0]
const newsletter = types.find((x) => x.type === "Newsletter")!
const campaignCount = types.reduce((s, x) => s + x.campaigns, 0)
const biggest = (Math.max(...data.top_campaigns.map((c) => c.revenue)) / t.revenue) * 100
/** "W02" as the ISO date of its Monday. */
const weekStart = (w: string) =>
  new Date(Date.parse(t.date_range.start) + (Number(w.slice(1)) - 1) * 7 * 864e5).toISOString().slice(0, 10)
const weekly = data.by_week.map((w) => {
  const lead = data.by_week_type.find((x) => x.week === w.week && x.type === top.type)?.revenue ?? 0
  return { week: weekStart(w.week), top: lead, rest: w.revenue - lead }
})

export default function EmailDashboard() {
  return (
    <ThemeProvider>
      <EmailInner />
    </ThemeProvider>
  )
}

function EmailInner() {
  const { locale } = useLocale()
  const m = labels[locale]
  const f = fmt(locale)
  const type = (s: string) => TYPES[s][locale]
  /** Same name inside a sentence. */
  const inline = (s: string) => type(s).toLowerCase()
  const topName = type(top.type)

  return (
    <DashPage
      back={m.back}
      context={m.context}
      title={m.title(topName, f.pct(top.share, 0))}
      summary={m.summary(top.campaigns, campaignCount, f.pct(openRate(top), 0), inline(mostOpened.type), f.pct(openRate(mostOpened), 0), f.pct(biggest, 0))}
    >
      <StatStrip
        items={[
          { key: "revenue", value: f.money(t.revenue), note: m.notes.revenue(f.n(t.orders)) },
          { key: "rpe", value: f.money(t.rpe, "USD", 2), note: m.notes.rpe(f.n(t.delivered)) },
          { key: "open", value: f.pct(t.open_rate), note: m.notes.open(f.pct(t.click_rate)) },
          { key: "conv", value: f.pct(t.conv_rate), note: m.notes.conv(f.pct(t.unsub_rate, 2)) },
        ].map((s) => {
          const [label, scope] = m.stats[s.key as keyof typeof m.stats]
          return { ...s, label, scope }
        })}
      />

      <ChartRow>
        <ChartCard title={m.chart} alt={m.chartAlt(topName)} legend={[{ label: topName, accent: true }, { label: m.rest }]}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="week" tickFormatter={f.day} {...AXIS} tickMargin={10} interval="equidistantPreserveStart" minTickGap={12} />
              <YAxis domain={[0, 25e4]} ticks={[0, 5e4, 1e5, 15e4, 2e5, 25e4]} tickFormatter={(v: number) => (v ? f.compact(v) : "$0")} {...AXIS} width={52} />
              <Tooltip
                cursor={{ fill: "var(--grid)" }}
                content={({ active, payload, label }) => (
                  <ChartTooltip active={active} payload={payload as never} label={label ? `${m.weekOf} ${f.day(String(label))}` : ""} format={(v) => f.money(v)} />
                )}
              />
              <Bar dataKey="rest" name={m.rest} stackId="r" fill="var(--quiet)" isAnimationActive={false} />
              <Bar dataKey="top" name={topName} stackId="r" fill="var(--accent-dash)" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ShareCard
          title={m.types}
          items={types.map((x) => ({
            key: x.type,
            label: type(x.type),
            left: f.money(x.rpe, "USD", 2),
            right: m.left(f.money(x.revenue), f.pct(x.share, 0)),
            share: (x.rpe / types[0].rpe) * 100,
            accent: x === top,
          }))}
          note={m.typesNote(inline(top.type), inline(newsletter.type), f.n(top.rpe / newsletter.rpe))}
        />
      </ChartRow>

      <DataTable
        id="tests-h"
        title={m.tests}
        hint={m.testsHint}
        cols={m.testCols}
        groups={data.ab_tests.map((ab) => {
          const a = { subject: ab.subject_a, open: ab.a_open_rate, click: ab.a_click_rate, revenue: ab.a_revenue }
          const b = { subject: ab.subject_b, open: ab.b_open_rate, click: ab.b_click_rate, revenue: ab.b_revenue }
          const [win, lose] = ab.winner === "A" ? [a, b] : [b, a]
          const lift = f.pct((win.revenue / lose.revenue - 1) * 100, 0)
          return [
            { key: ab.test, level: "head" as const, cells: [TESTS[ab.test][locale], "", "", ""], tag: m.perVariant(f.n(ab.sent_per_variant)) },
            ...[a, b].map((v) => ({
              key: v.subject,
              level: "child" as const,
              cells: [v.subject, f.pct(v.open), f.pct(v.click), f.money(v.revenue)],
              tag: v === win ? (win.open < lose.open ? m.wonLess(lift) : m.won(lift)) : undefined,
              accent: v === win ? 3 : undefined,
            })),
          ]
        })}
      />
      <DataTable
        id="campaigns-h"
        title={m.campaigns}
        hint={m.campaignsHint(campaignCount)}
        cols={m.campCols}
        text={[0, 1]}
        groups={[
          data.top_campaigns.map((c) => ({
            key: c.campaign_name,
            cells: [c.campaign_name, type(c.type), f.n(c.sent), f.pct(c.open_rate), f.pct(c.click_rate), f.money(c.revenue)],
          })),
        ]}
      />
    </DashPage>
  )
}
