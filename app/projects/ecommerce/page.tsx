"use client"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import data from "@/public/data/ecommerce.json"
import { fmt } from "@/lib/format"
import { useLocale } from "@/lib/locale-context"
import { ThemeProvider } from "@/lib/theme-context"
import { AXIS, ChartCard, ChartRow, ChartTooltip, DashPage, DataTable, ShareCard, StatStrip } from "@/components/dashboard/dash-kit"

const labels = {
  es: {
    back: "Proyectos",
    context: "Tienda online, enero a diciembre de 2024. Datos de muestra.",
    title: (c: string) => `${c} trae más de la mitad de los ingresos`,
    summary: (rev: string, orders: string, lost: string) =>
      `Aporta el ${rev} con solo el ${orders} de los pedidos. La mayor pérdida del embudo está antes del carrito: el ${lost} de las vistas de producto no llega a añadirse.`,
    stats: {
      revenue: ["Ingresos", "Todo el año"],
      orders: ["Pedidos", "Todo el año"],
      aov: ["Ticket medio", "Por pedido"],
      ltv: ["Gasto por cliente", "Acumulado en el año"],
    },
    notes: {
      revenue: (p: string) => `${p} entre noviembre y diciembre`,
      orders: (n: string) => `${n} clientes`,
      aov: (a: string, b: string) => `Entre ${a} y ${b} cada mes`,
      ltv: (p: string) => `${p} compró más de una vez`,
    },
    chart: "Ingresos por mes",
    chartAlt: (c: string) => `Ingresos mensuales de 2024, ${c} frente al resto de categorías`,
    rest: "Resto de categorías",
    funnel: "De la visita a la compra",
    steps: { sessions: "Sesiones", product_views: "Vistas de producto", add_to_cart: "Añadidos al carrito", checkout: "Inicio de pago", purchase: "Compras" } as Record<string, string>,
    funnelNote: (p: string) => `De cada 100 sesiones, ${p} terminan en compra.`,
    categories: "Categorías",
    categoriesHint: "De mayor a menor ingreso.",
    catCols: ["Categoría", "Ingresos", "% de ingresos", "Pedidos", "Ticket medio"],
    products: "Productos con más ingresos",
    productsHint: "Los diez primeros del año.",
    prodCols: ["Producto", "Categoría", "Pedidos", "Ticket medio", "Ingresos"],
  },
  en: {
    back: "Projects",
    context: "Online store, January to December 2024. Sample data.",
    title: (c: string) => `${c} brings in more than half of revenue`,
    summary: (rev: string, orders: string, lost: string) =>
      `It makes ${rev} of revenue from only ${orders} of orders. The biggest loss in the funnel comes before the cart: ${lost} of product views never reach it.`,
    stats: {
      revenue: ["Revenue", "Full year"],
      orders: ["Orders", "Full year"],
      aov: ["Average order value", "Per order"],
      ltv: ["Spend per customer", "Total over the year"],
    },
    notes: {
      revenue: (p: string) => `${p} in November and December`,
      orders: (n: string) => `${n} customers`,
      aov: (a: string, b: string) => `Between ${a} and ${b} each month`,
      ltv: (p: string) => `${p} bought more than once`,
    },
    chart: "Revenue by month",
    chartAlt: (c: string) => `Monthly revenue in 2024, ${c} against all other categories`,
    rest: "Other categories",
    funnel: "From visit to purchase",
    steps: { sessions: "Sessions", product_views: "Product views", add_to_cart: "Added to cart", checkout: "Checkout started", purchase: "Purchases" } as Record<string, string>,
    funnelNote: (p: string) => `Out of every 100 sessions, ${p} end in a purchase.`,
    categories: "Categories",
    categoriesHint: "From highest to lowest revenue.",
    catCols: ["Category", "Revenue", "% of revenue", "Orders", "Average order value"],
    products: "Products with the most revenue",
    productsHint: "The top ten of the year.",
    prodCols: ["Product", "Category", "Orders", "Average order value", "Revenue"],
  },
}

/** The export is in English; these are its Spanish names. */
const ES: Record<string, string> = {
  Electronics: "Electrónica",
  Home: "Hogar",
  Clothing: "Ropa",
  Sports: "Deporte",
  Beauty: "Belleza",
  Books: "Libros",
  "Wireless Earbuds": "Auriculares inalámbricos",
  "Mechanical Keyboard": "Teclado mecánico",
  "Smart Watch": "Reloj inteligente",
  "4K Monitor": "Monitor 4K",
  "USB-C Hub": "Hub USB-C",
  "Air Purifier": "Purificador de aire",
  "Throw Blanket": "Manta",
  "Ceramic Mug Set": "Juego de tazas de cerámica",
  "LED Desk Lamp": "Lámpara LED de escritorio",
  "Knife Set": "Juego de cuchillos",
}

const t = data.totals
const categories = [...data.by_category].sort((a, b) => b.revenue - a.revenue)
const top = categories[0]
const monthly = data.by_month.map((m) => {
  const lead = data.by_month_category.find((x) => x.month === m.month && x.category === top.category)!.revenue
  return { month: m.month, top: lead, rest: m.revenue - lead }
})
const peakShare = (data.by_month.filter((m) => m.month >= "2024-11").reduce((s, m) => s + m.revenue, 0) / t.revenue) * 100
const aovs = data.by_month.map((m) => m.aov)
const count = (stage: string) => data.funnel.find((s) => s.stage === stage)!.count
const lostBeforeCart = (1 - count("add_to_cart") / count("product_views")) * 100

export default function EcommerceDashboard() {
  return (
    <ThemeProvider>
      <EcommerceInner />
    </ThemeProvider>
  )
}

function EcommerceInner() {
  const { locale } = useLocale()
  const m = labels[locale]
  const f = fmt(locale)
  const name = (s: string) => (locale === "es" ? (ES[s] ?? s) : s)
  const topName = name(top.category)

  return (
    <DashPage
      back={m.back}
      context={m.context}
      title={m.title(topName)}
      summary={m.summary(f.pct((top.revenue / t.revenue) * 100, 0), f.pct((top.orders / t.orders) * 100, 0), f.pct(lostBeforeCart, 0))}
    >
      <StatStrip
        items={[
          { key: "revenue", value: f.compact(t.revenue), note: m.notes.revenue(f.pct(peakShare, 0)) },
          { key: "orders", value: f.n(t.orders), note: m.notes.orders(f.n(t.customers)) },
          { key: "aov", value: f.money(t.aov, "USD", 2), note: m.notes.aov(f.money(Math.min(...aovs)), f.money(Math.max(...aovs))) },
          { key: "ltv", value: f.money(t.ltv), note: m.notes.ltv(f.pct(t.repeat_rate, 0)) },
        ].map((s) => {
          const [label, scope] = m.stats[s.key as keyof typeof m.stats]
          return { ...s, label, scope }
        })}
      />

      <ChartRow>
        <ChartCard title={m.chart} alt={m.chartAlt(topName)} legend={[{ label: topName, accent: true }, { label: m.rest }]}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="month" tickFormatter={f.month} {...AXIS} tickMargin={10} interval="equidistantPreserveStart" minTickGap={4} />
              <YAxis domain={[0, 4e6]} ticks={[0, 1e6, 2e6, 3e6, 4e6]} tickFormatter={(v: number) => (v ? f.compact(v) : "$0")} {...AXIS} width={52} />
              <Tooltip
                cursor={{ fill: "var(--grid)" }}
                content={({ active, payload, label }) => (
                  <ChartTooltip active={active} payload={payload as never} label={label ? `${f.month(String(label))} 2024` : ""} format={(v) => f.money(v)} />
                )}
              />
              <Bar dataKey="top" name={topName} stackId="r" fill="var(--accent-dash)" isAnimationActive={false} />
              <Bar dataKey="rest" name={m.rest} stackId="r" fill="var(--quiet)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ShareCard
          title={m.funnel}
          items={data.funnel.map((s) => ({ key: s.stage, label: m.steps[s.stage], left: f.n(s.count), right: f.pct(s.rate), share: s.rate }))}
          note={m.funnelNote(f.n(t.orders / (count("sessions") / 100)))}
        />
      </ChartRow>

      <DataTable
        id="categories-h"
        title={m.categories}
        hint={m.categoriesHint}
        cols={m.catCols}
        groups={[
          categories.map((c) => ({
            key: c.category,
            cells: [name(c.category), f.money(c.revenue), f.pct((c.revenue / t.revenue) * 100), f.n(c.orders), f.money(c.aov, "USD", 2)],
            accent: c === top ? 2 : undefined,
          })),
        ]}
      />
      <DataTable
        id="products-h"
        title={m.products}
        hint={m.productsHint}
        cols={m.prodCols}
        text={[0, 1]}
        groups={[
          data.top_products.map((p) => ({
            key: p.product,
            cells: [name(p.product), name(p.category), f.n(p.orders), f.money(p.aov, "USD", 2), f.money(p.revenue)],
          })),
        ]}
      />
    </DashPage>
  )
}
