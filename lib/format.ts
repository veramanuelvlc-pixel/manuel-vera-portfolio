import type { Locale } from "@/lib/i18n"

const MONTHS = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
}

export function fmt(locale: Locale) {
  // en-US output is identical in Node and browsers; Spanish swaps separators.
  const swap = (str: string) => (locale === "es" ? str.replace(/[.,]/g, (c) => (c === "," ? "." : ",")) : str)
  const num = (v: number, d = 0) =>
    swap(v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }))
  const sym = (cur: "USD" | "EUR") => (cur === "EUR" ? "€" : "$")
  /** Month of an ISO date or year-month: "nov". */
  const month = (iso: string) => MONTHS[locale][Number(iso.slice(5, 7)) - 1]
  return {
    n: (v: number, d = 0) => num(v, d),
    money: (v: number, cur: "USD" | "EUR" = "USD", d = 0) => sym(cur) + num(v, d),
    compact: (v: number, cur: "USD" | "EUR" = "USD") =>
      sym(cur) + (v >= 1e6 ? num(v / 1e6, 1) + "M" : num(v / 1e3, 0) + "K"),
    pct: (v: number, d = 1) => num(v, d) + "%",
    month,
    /** ISO date as "5 feb" or "Feb 5". */
    day: (iso: string) => (locale === "es" ? `${Number(iso.slice(8))} ${month(iso)}` : `${month(iso)} ${Number(iso.slice(8))}`),
  }
}
