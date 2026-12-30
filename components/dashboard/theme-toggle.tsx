"use client"
import { Sun, Moon } from "lucide-react"
import { useLocale } from "@/lib/locale-context"
import { useTheme } from "@/lib/theme-context"

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === "dark"
  const es = useLocale().locale === "es"
  const label = es ? (dark ? "Modo claro" : "Modo oscuro") : dark ? "Light mode" : "Dark mode"
  return (
    <button
      onClick={toggle}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  )
}
