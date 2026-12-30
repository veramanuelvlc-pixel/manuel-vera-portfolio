"use client"
import Image from "next/image"
import { useLocale } from "@/lib/locale-context"
import portrait from "@/public/images/manuel-vera.jpg"

export function Portrait({ sizes, className = "" }: { sizes: string; className?: string }) {
  const { t } = useLocale()
  return (
    <Image src={portrait} alt={t.hero.portraitAlt} sizes={sizes} quality={90} preload className={`mv-portrait h-auto w-full ${className}`} />
  )
}
