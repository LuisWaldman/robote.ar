export interface NewsArticle {
  slug: string
  category: string
  title: string
  summary: string
  body: string[]
  date: string
  readTime: string
  author: string
  visual?: string
  image?: string
  source?: {
    title: string
    url: string
  }
}
