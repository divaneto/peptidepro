import legal from "../../content/legal.json"
import learn from "../../content/learn.json"

export type LegalPage = { title: string; updated: string | null; summary: string; html: string }
export type Article = { slug: string; category: string; title: string; date: string | null; minutes: number; summary: string; html: string }

export const LEGAL = legal as Record<string, LegalPage>
export const ARTICLES = learn as Article[]
