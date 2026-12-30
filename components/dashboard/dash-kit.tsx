import type { TooltipContentProps } from "recharts"
import { DashTopNav } from "@/components/dashboard/dash-top-nav"
import { useTheme } from "@/lib/theme-context"

/*
 * Shared surface for the four dashboards. Every page reads the same way: the
 * conclusion first, four key figures, one main chart with a side panel, then
 * tables. One accent, spent only on the figure the conclusion is about.
 */

/* Warm set, matched to the portfolio's marketing pages. Also re-points the
 * shadcn tokens the top nav reads, so the bar sits on the same ground. */
const DARK_VARS = {
  "--bg": "#171312",
  "--panel": "#1f1a19",
  "--line": "#352e2b",
  "--txt": "#fff0e4",
  "--txt2": "#c9bcb3",
  "--txt3": "#a3978f",
  "--track": "#352e2b",
  "--quiet": "#8c8078",
  "--accent-dash": "#00c4b0",
  "--good": "#4cc38a",
  "--bad": "#f0787b",
  "--grid": "#2b2523",
  "--tip": "#2b2523",
  "--tip-line": "#453c38",
  "--background": "#171312",
  "--foreground": "#fff0e4",
  "--border": "#352e2b",
  "--muted-foreground": "#c9bcb3",
} as React.CSSProperties

const LIGHT_VARS = {
  "--bg": "#faf5f0",
  "--panel": "#ffffff",
  "--line": "#e8ded6",
  "--txt": "#211c1b",
  "--txt2": "#5a4f49",
  "--txt3": "#73675f",
  "--track": "#eee5dd",
  "--quiet": "#a3978f",
  "--accent-dash": "#007a6e",
  "--good": "#177a45",
  "--bad": "#c62f33",
  "--grid": "#f0e8e1",
  "--tip": "#ffffff",
  "--tip-line": "#e8ded6",
  "--background": "#faf5f0",
  "--foreground": "#211c1b",
  "--border": "#e8ded6",
  "--muted-foreground": "#5a4f49",
} as React.CSSProperties

/** Axis props shared by every chart. */
export const AXIS = { tick: { fill: "var(--txt3)", fontSize: 12 }, tickLine: false, axisLine: false } as const

export function DashPage({
  back,
  context,
  title,
  summary,
  children,
}: {
  back: string
  context: string
  title: string
  summary: string
  children: React.ReactNode
}) {
  const dark = useTheme().theme === "dark"
  return (
    <div
      className="min-h-screen bg-[var(--bg)] font-[family-name:var(--font-inter)] text-sm text-[var(--txt)]"
      style={dark ? DARK_VARS : LIGHT_VARS}
    >
      <DashTopNav backLabel={back} />
      <main className="mx-auto w-full max-w-[1360px] px-4 pb-16 pt-8 md:px-8 md:pt-12">
        <header>
          <p className="text-[var(--txt3)]">{context}</p>
          <h1 className="mt-3 max-w-[24ch] font-[family-name:var(--font-urbanist)] text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] font-light leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--txt2)]">{summary}</p>
        </header>
        {children}
      </main>
    </div>
  )
}

export type Stat = { key: string; label: string; scope: string; value: string; note: string; tone?: string }

/** Key figures: one strip, divided by hairlines. */
export function StatStrip({ items, caption }: { items: Stat[]; caption?: string }) {
  return (
    <section className="mt-10">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)] lg:grid-cols-4">
        {items.map((s) => (
          <div key={s.key} className="row-span-4 grid grid-rows-subgrid gap-0 bg-[var(--panel)] p-4 md:p-6">
            <dt className="font-medium">{s.label}</dt>
            <dd className="text-[13px] text-[var(--txt3)]">{s.scope}</dd>
            <dd className="pt-4 font-[family-name:var(--font-urbanist)] text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-none tracking-[-0.01em]">
              {s.value}
            </dd>
            <dd className={`mt-3 text-[13px] tabular-nums ${s.tone ?? "text-[var(--txt2)]"}`}>{s.note}</dd>
          </div>
        ))}
      </dl>
      {caption && <p className="mt-3 text-[13px] text-[var(--txt3)]">{caption}</p>}
    </section>
  )
}

const CARD = "rounded-xl border border-[var(--line)] bg-[var(--panel)]"

/** Main chart beside its side panel. */
export function ChartRow({ children }: { children: React.ReactNode }) {
  return <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">{children}</div>
}

export function ChartCard({
  title,
  alt,
  legend,
  children,
}: {
  title: string
  alt: string
  legend?: { label: string; accent?: boolean }[]
  children: React.ReactNode
}) {
  return (
    <section className={`${CARD} flex flex-col p-4 md:p-6`}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 className="mr-auto text-base font-medium">{title}</h2>
        {legend?.map((l) => (
          <span key={l.label} className={`flex items-center gap-2 ${l.accent ? "" : "text-[var(--txt2)]"}`}>
            <span aria-hidden className={`h-0.5 w-4 ${l.accent ? "bg-[var(--accent-dash)]" : "bg-[var(--quiet)]"}`} /> {l.label}
          </span>
        ))}
      </div>
      {/* Grows with the side panel; the inner layer gives Recharts a definite height. */}
      <div className="relative mt-6 min-h-[320px] flex-1" role="img" aria-label={alt}>
        <div className="absolute inset-0">{children}</div>
      </div>
    </section>
  )
}

export type Share = { key: string; label: string; left: string; right: string; share: number; accent?: boolean }

/** Side panel: a few labelled bars and the sentence they add up to. */
export function ShareCard({ title, items, note }: { title: string; items: Share[]; note: string }) {
  return (
    <section className={`${CARD} flex flex-col p-4 md:p-6`}>
      <h2 className="text-base font-medium">{title}</h2>
      <ul className={`mt-6 flex flex-col ${items.length > 3 ? "gap-4" : "gap-6"}`}>
        {items.map((s) => (
          <li key={s.key}>
            <p>{s.label}</p>
            <p className="mt-1 flex justify-between gap-3 tabular-nums text-[var(--txt2)]">
              <span>{s.left}</span>
              <span>{s.right}</span>
            </p>
            <div aria-hidden className="mt-2 h-1 rounded-full bg-[var(--track)]">
              <div
                className={`h-full rounded-full ${s.accent ? "bg-[var(--accent-dash)]" : "bg-[var(--quiet)]"}`}
                style={{ width: `${s.share}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-6 leading-relaxed text-[var(--txt2)]">{note}</p>
    </section>
  )
}

export type Row = {
  key: string
  /** First cell is the row header. */
  cells: string[]
  /** Group heading, or an item nested under one. */
  level?: "head" | "child"
  tag?: string
  /** Index of the cell that carries the accent, with the tag. */
  accent?: number
}

/** `text` lists the columns that hold words and align left. */
export function DataTable({
  id,
  title,
  hint,
  cols,
  groups,
  text = [0],
}: {
  id: string
  title: string
  hint: string
  cols: string[]
  groups: Row[][]
  text?: number[]
}) {
  const align = (i: number) => (text.includes(i) ? "text-left" : "text-right tabular-nums")
  return (
    <section className={`${CARD} mt-4`}>
      <div className="p-4 pb-2 md:p-6 md:pb-2">
        <h2 id={id} className="text-base font-medium">{title}</h2>
        <p className="mt-1 text-[var(--txt3)]">{hint}</p>
      </div>
      <div className="overflow-x-auto px-1 pb-2 md:px-3" role="region" aria-labelledby={id} tabIndex={0}>
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="text-[13px] text-[var(--txt3)]">
              {cols.map((col, i) => (
                <th key={col} scope="col" className={`px-3 py-3 font-normal ${align(i)}`}>{col}</th>
              ))}
            </tr>
          </thead>
          {groups.map((rows) => (
            <tbody key={rows[0].key} className="border-t border-[var(--line)]">
              {rows.map((r) => (
                <tr key={r.key} className={r.level === "head" ? "font-medium" : "text-[var(--txt2)]"}>
                  {r.cells.map((cell, i) =>
                    i === 0 ? (
                      <th
                        key={i}
                        scope="row"
                        className={`py-3 pr-3 text-left ${r.level === "child" ? "pl-8" : "pl-3"} ${
                          r.level === "head" ? "font-medium" : r.level === "child" ? "font-normal" : "font-normal text-[var(--txt)]"
                        }`}
                      >
                        {cell}
                        {r.tag && (
                          <span className={`ml-3 whitespace-nowrap text-[13px] font-normal ${r.accent === undefined ? "text-[var(--txt3)]" : "text-[var(--accent-dash)]"}`}>
                            {r.tag}
                          </span>
                        )}
                      </th>
                    ) : (
                      <td key={i} className={`whitespace-nowrap px-3 py-3 ${align(i)} ${r.accent === i ? "font-medium text-[var(--accent-dash)]" : ""}`}>
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}

export function TipBox({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[var(--tip-line)] bg-[var(--tip)] px-3 py-2 text-[var(--txt)] shadow-lg">
      <p className="mb-1 text-xs text-[var(--txt2)]">{label}</p>
      {children}
    </div>
  )
}

/** Recharts tooltip: a label line plus one formatted row per series. */
export function ChartTooltip({
  active,
  payload,
  label,
  format,
}: Partial<TooltipContentProps<number, string>> & { format: (v: number) => string }) {
  if (!active || !payload?.length) return null
  return (
    <TipBox label={String(label ?? "")}>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-sm tabular-nums">
          <span aria-hidden className="h-0.5 w-3" style={{ backgroundColor: p.color }} />
          <span className="text-[var(--txt2)]">{p.name}</span>
          <span className="ml-auto pl-3 font-medium">{format(p.value as number)}</span>
        </p>
      ))}
    </TipBox>
  )
}
