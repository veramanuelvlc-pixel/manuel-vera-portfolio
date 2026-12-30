"use client"
import Link from "next/link"
import { useLocale } from "@/lib/locale-context"
import { contact } from "@/lib/i18n"
import { DataWave } from "./data-wave"

/** A designed close: the ribbons return behind the name at full width. */
export function SiteFooter() {
  const { t, locale } = useLocale()
  const year = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden bg-[var(--stage)] text-[var(--ink)]">
      <hr className="mv-rule" />
      <DataWave id="wave-footer" className="absolute bottom-0 left-0 h-[70%] w-full opacity-70" />
      <div className="relative flex flex-col gap-10 px-[var(--gutter)] pt-10 sm:flex-row sm:justify-between">
        <nav data-reveal className="flex flex-col gap-1.5">
          <Link href="/" className="mv-link inline-block w-fit first-letter:uppercase">{t.nav.home}</Link>
          <Link href="/projects" className="mv-link inline-block w-fit first-letter:uppercase">{t.nav.projects}</Link>
          <Link href="/about" className="mv-link inline-block w-fit first-letter:uppercase">{t.nav.about}</Link>
          <a href={contact.cv[locale]} download={contact.cvName[locale]} className="mv-link inline-block w-fit first-letter:uppercase">{t.nav.cv}</a>
        </nav>
        <div data-reveal style={{ "--i": 1 } as React.CSSProperties} className="flex flex-col gap-1.5 sm:items-end">
          <a href={`mailto:${contact.email}`} className="mv-link w-fit">{contact.email}</a>
          <a href={contact.whatsappWith(t.hero.mailSubject)} target="_blank" rel="noopener noreferrer" className="mv-link inline-block w-fit first-letter:uppercase">WhatsApp</a>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="mv-link inline-block w-fit first-letter:uppercase">LinkedIn</a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="mv-link inline-block w-fit first-letter:uppercase">GitHub</a>
        </div>
      </div>
      <p
        aria-hidden
        data-reveal
        style={{ "--i": 2 } as React.CSSProperties}
        className="relative mt-16 whitespace-nowrap px-[calc(var(--gutter)-0.04em)] text-[18.6vw] font-light leading-[0.9] tracking-[-0.05em]"
      >
        Manuel Vera
      </p>
      <p className="relative flex flex-col gap-1 px-[var(--gutter)] pb-8 pt-6 text-[length:var(--step-small)] text-[var(--muted)] sm:flex-row sm:justify-between">
        <span>© {year} Manuel Vera. {t.footer.rights}</span>
        <span>{t.footer.data}</span>
      </p>
    </footer>
  )
}
