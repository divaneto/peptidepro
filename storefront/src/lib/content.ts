import legal from "../../content/legal.json"
import learn from "../../content/learn.json"
import footnote from "../../content/learn-footnote.json"

export type LegalPage = { title: string; updated: string | null; summary: string; html: string }
export type Article = {
  slug: string
  category: string
  title: string
  date: string | null
  datePublished: string | null
  dateModified: string | null
  minutes: number
  summary: string
  html: string
  image?: string | null
}

export const LEGAL = legal as Record<string, LegalPage>
export const ARTICLES = learn as Article[]

/** Disclaimer printed under every guide (live text). */
export const LEARN_FOOTNOTE = footnote as string
