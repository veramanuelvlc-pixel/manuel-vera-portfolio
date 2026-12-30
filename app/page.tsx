"use client"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { useLocale } from "@/lib/locale-context"
import { contact } from "@/lib/i18n"
import { projects, type ProjectSlug } from "@/lib/projects"
import { Accent } from "@/components/site/accent"
import { DataWave } from "@/components/site/data-wave"
import { Portrait } from "@/components/site/portrait"
import { SiteNav } from "@/components/site/site-nav"
import { Stage } from "@/components/site/stage"
import { Pipeline } from "@/components/site/pipeline"
import { ContactField } from "@/components/site/contact-field"
import { SiteFooter } from "@/components/site/site-footer"
import { Reveal } from "@/components/site/reveal"
import { SkipLink } from "@/components/site/skip-link"
import metaAdsShot from "@/public/images/work/meta-ads.png"

export default function Home() {
  const { t, locale } = useLocale()
  const [active, setActive] = useState<ProjectSlug>(projects[0].slug)
  const mail = `mailto:${contact.email}?subject=${encodeURIComponent(t.hero.mailSubject)}`

  return (
    <div className="mv min-h-svh">
      <SkipLink />
      <Reveal />

      <SiteNav />

      <main id="main">
      {/* ── Cover: the person and the work, side by side ── */}
      <section className="mv-studio relative overflow-hidden pb-16 lg:h-[calc(100svh-var(--nav-h))] lg:max-h-[960px] lg:min-h-[600px] lg:pb-0">
        <DataWave id="wave-hero" className="absolute left-0 top-[min(52vw,300px)] h-[200px] w-full opacity-60 lg:bottom-0 lg:top-auto lg:h-[44%] lg:opacity-90" />
        <div className="relative mx-auto w-full max-w-[560px] lg:absolute lg:bottom-0 lg:left-[31%] lg:w-[min(50vw,calc(100svh-var(--nav-h)),860px)] lg:max-w-none">
          <Portrait sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>

        <div className="relative -mt-5 px-[var(--gutter)] lg:mt-0 lg:flex lg:h-full lg:max-w-[calc(36vw+var(--gutter))] lg:flex-col lg:justify-center lg:pb-[6vh]">
          <h1 data-reveal>
            <span translate="no" className="mb-4 block text-[length:var(--step-lead)] font-normal tracking-normal">
              Manuel Vera
            </span>
            <span className="block text-[clamp(2.75rem,1.2rem+4vw,5.5rem)]">
              <Accent>{t.hero.headline}</Accent>
            </span>
          </h1>
          <p data-reveal style={{ "--i": 1 } as React.CSSProperties} className="mt-6 max-w-[36ch] lg:max-w-[min(36ch,27vw)]">
            {t.hero.sentence}
          </p>
          <div data-reveal style={{ "--i": 2 } as React.CSSProperties} className="mt-8 flex flex-wrap gap-3 lg:max-w-[27vw]">
            <a href={mail} className="mv-btn">
              {t.hero.action}
            </a>
            <a
              href={contact.whatsappWith(t.hero.mailSubject)}
              target="_blank"
              rel="noopener noreferrer"
              className="mv-btn mv-btn-alt"
            >
              {t.hero.whatsappAction}
            </a>
          </div>
        </div>

        <div className="mt-12 px-[var(--gutter)] lg:absolute lg:bottom-[9%] lg:right-[var(--gutter)] lg:mt-0 lg:w-[clamp(300px,27vw,400px)] lg:px-0">
          <Stage auto compact active={null} className="h-[492px]" />
        </div>
      </section>

      {/* ── Work: dim names on the left, the lit one's data on the right ── */}
      <section id="proyectos" aria-labelledby="work-h" className="scroll-mt-[var(--nav-h)] px-[var(--gutter)] py-24 lg:py-36">
        <h2 id="work-h" data-reveal className="text-[length:var(--step-head)]">
          {t.work.heading}
        </h2>
        <p data-reveal style={{ "--i": 1 } as React.CSSProperties} className="mt-3 hidden text-[var(--muted)] lg:block">
          {t.work.hint}
        </p>
        <div className="mt-10 grid gap-16 lg:mt-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <ul>
              {projects.map((p, i) => (
                <li key={p.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <Link
                    href={`/projects/${p.slug}`}
                    onMouseEnter={() => setActive(p.slug)}
                    onFocus={() => setActive(p.slug)}
                    data-on={active === p.slug}
                    className="mv-row flex items-end justify-between gap-6 py-6"
                  >
                    <span>
                      <span className="block text-[clamp(1.625rem,1.2rem+1.7vw,2.625rem)] font-light leading-[1.1] tracking-[-0.02em]">{p.title}</span>
                      <span className="mt-1.5 block text-[length:var(--step-small)]">
                        {p.kind[locale]}, {p.scale[locale]}
                      </span>
                    </span>
                    <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden className="mb-1 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/projects" data-reveal className="mv-link mt-10 inline-block">
              {t.work.all}
            </Link>
          </div>
          <Stage active={active} className="hidden h-[640px] lg:block" />
        </div>
      </section>

      {/* ── Proof: cream band, two figures and one real dashboard ── */}
      <section aria-labelledby="stats-h" className="mv-cream px-[var(--gutter)] py-24 lg:py-32">
        <h2 id="stats-h" data-reveal className="text-[length:var(--step-head)]">
          <Accent>{t.stats.heading}</Accent>
        </h2>
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div className="flex flex-col justify-between gap-10">
            {[t.stats.a, t.stats.b].map((s, i) => (
              <div key={s.figure} data-reveal style={{ "--i": i } as React.CSSProperties} className="border-t border-[var(--rule)] pt-5">
                <p className="text-[clamp(4.5rem,2rem+7vw,8.5rem)] font-light leading-[0.9] tracking-[-0.04em]">{s.figure}</p>
                <p className="mt-4 max-w-[26ch]">{s.caption}</p>
              </div>
            ))}
          </div>
          <figure data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <Image
              src={metaAdsShot}
              alt={t.stats.photoAlt}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="h-auto w-full rounded-lg"
            />
            <figcaption className="mt-4 text-[length:var(--step-small)] text-[var(--muted)]">{t.stats.photoCaption}</figcaption>
          </figure>
        </div>
      </section>

      {/* ── How it works: drag through the stages ── */}
      <div className="pt-24 lg:pt-36">
        <Pipeline />
      </div>

      {/* ── Letter ── */}
      <section aria-labelledby="letter-h" className="grid gap-10 px-[var(--gutter)] py-28 lg:grid-cols-2 lg:gap-16 lg:py-44">
        <h2 id="letter-h" data-reveal className="self-start text-[length:var(--step-title)] lg:sticky lg:top-[calc(var(--nav-h)+48px)]">
          <Accent>{t.letter.heading}</Accent>
        </h2>
        <div className="max-w-[60ch]">
          {t.letter.paragraphs.map((para, i) => {
            const hl = t.letter.highlight
            const at = para.indexOf(hl)
            return (
              <p key={i} data-reveal style={{ "--i": i } as React.CSSProperties} className="mb-[1.5em]">
                {at === -1 ? (
                  para
                ) : (
                  <>
                    {para.slice(0, at)}
                    <mark className="mv-mark">{hl}</mark>
                    {para.slice(at + hl.length)}
                  </>
                )}
              </p>
            )
          })}
          <p data-reveal className="mt-10 font-[family-name:var(--font-serif-accent)] text-[length:var(--step-lead)] font-light italic">Manuel Vera</p>
          <p data-reveal className="text-[length:var(--step-small)] text-[var(--muted)]">{t.letter.role}</p>
          <Link data-reveal href="/about" className="mv-link mt-8 inline-block">
            {t.letter.more}
          </Link>
        </div>
      </section>

      {/* ── Contact: one field ── */}
      <section id="contacto" aria-labelledby="contact-h" className="relative scroll-mt-[var(--nav-h)] overflow-hidden px-[var(--gutter)] pb-28 lg:pb-40">
        <hr className="mv-rule mb-16 lg:mb-24" />
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <h2 id="contact-h" data-reveal className="text-[length:var(--step-head)]">
            <span className="block"><Accent>{t.contactBlock.promptA}</Accent></span>
            <span className="mt-4 block text-[length:var(--step-lead)] tracking-normal text-[var(--muted)]">{t.contactBlock.promptB}</span>
          </h2>
          <div>
          <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <ContactField />
          </div>
          <dl data-reveal style={{ "--i": 2 } as React.CSSProperties} className="mt-14 grid grid-cols-1 text-base sm:grid-cols-[9rem_1fr] sm:gap-x-6 sm:gap-y-3 [&>dt:not(:first-child)]:mt-5 sm:[&>dt:not(:first-child)]:mt-0">
            <dt className="text-[var(--muted)]">{t.contactBlock.email}</dt>
            <dd><a href={`mailto:${contact.email}`} className="mv-link">{contact.email}</a></dd>
            <dt className="text-[var(--muted)]">{t.contactBlock.whatsapp}</dt>
            <dd><a href={contact.whatsappWith(t.hero.mailSubject)} target="_blank" rel="noopener noreferrer" className="mv-link">{contact.whatsappLabel}</a></dd>
            <dt className="text-[var(--muted)]">{t.contactBlock.location}</dt>
            <dd>{t.contactBlock.locationValue}</dd>
            <dt className="text-[var(--muted)]">{t.contactBlock.languages}</dt>
            <dd>{t.contactBlock.languagesValue}</dd>
          </dl>
          </div>
        </div>
      </section>

      </main>

      <SiteFooter />
    </div>
  )
}
