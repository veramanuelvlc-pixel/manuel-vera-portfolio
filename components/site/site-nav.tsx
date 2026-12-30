"use client"
import Link from "next/link"
import { useLocale } from "@/lib/locale-context"
import { contact } from "@/lib/i18n"

/** Bar for every marketing page: wordmark, a few links, one action. */
export function SiteNav({ current }: { current?: "about" | "projects" }) {
  const { t, locale, toggle } = useLocale()
  const link = (active = false) =>
    `inline-block py-1 transition-colors duration-150 first-letter:uppercase hover:text-[var(--ink)] ${active ? "text-[var(--ink)]" : "text-[var(--muted)]"}`
  return (
    <header className="z-40 bg-[var(--bg)] md:sticky md:top-0">
      <div className="flex min-h-[var(--nav-h)] flex-wrap items-center gap-x-6 gap-y-1 px-[var(--gutter)] py-3">
        <Link href="/" translate="no" className="mr-auto bg-[image:var(--grad)] bg-clip-text text-2xl font-semibold tracking-[-0.03em] text-transparent">
          Manuel Vera
        </Link>
        <nav className="order-3 flex w-full flex-wrap gap-x-6 text-[length:var(--step-small)] md:order-none md:w-auto">
          <Link href="/projects" className={link(current === "projects")} aria-current={current === "projects" ? "page" : undefined}>
            {t.nav.projects}
          </Link>
          <Link href="/about" className={link(current === "about")} aria-current={current === "about" ? "page" : undefined}>
            {t.nav.about}
          </Link>
          <a href={contact.cv[locale]} download={contact.cvName[locale]} className={link()}>{t.nav.cv}</a>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={link()}>LinkedIn</a>
        </nav>
        <button
          type="button"
          onClick={toggle}
          className={`${link()} text-[length:var(--step-small)]`}
          lang={locale === "es" ? "en" : "es"}
        >
          {locale === "es" ? "English" : "Español"}
        </button>
        <a
          href={`mailto:${contact.email}?subject=${encodeURIComponent(t.hero.mailSubject)}`}
          className="mv-btn mv-btn-alt !min-h-[42px] !px-4"
        >
          {t.nav.write}
        </a>
      </div>
      <hr className="mv-rule" />
    </header>
  )
}
