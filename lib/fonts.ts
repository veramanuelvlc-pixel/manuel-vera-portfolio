import { Inter, JetBrains_Mono, Source_Serif_4, Urbanist } from "next/font/google"

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// The marketing pages (home, about, projects index) are set in a light Urbanist,
// with one word per heading in Source Serif italic; the dashboards keep Inter.
export const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
})

export const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-serif-accent",
})
