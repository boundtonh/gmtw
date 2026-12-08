import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'
import { products } from '@/lib/products'
import { locations } from '@/lib/locations'
import { woodSpeciesData } from '@/lib/woodSpecies.generated'
import type { Project, ProjectLink } from '@/lib/types'

// Project content is managed in Pages CMS (see /.pages.yml) and committed as
// Markdown to content/projects. Read at build time — never import client-side.

const PROJECTS_DIR = path.join(process.cwd(), 'content', 'projects')

// Unpublished entries (incl. the sample projects) are visible in local dev only
const SHOW_UNPUBLISHED = process.env.NODE_ENV === 'development'

const PIECE_LABELS: Record<string, string> = {
  'live-edge-tables': 'Live Edge Table',
  'river-tables': 'River Table',
  'ocean-tables': 'Ocean Table',
  'dining-tables': 'Dining Table',
  'conference-tables': 'Conference Table',
  'coffee-tables': 'Coffee Table',
  benches: 'Bench',
  'console-tables': 'Console Table',
  'countertops-island-tops': 'Countertop / Island Top',
  'bars-bar-tops': 'Bar / Bar Top',
  'floating-shelves-mantels': 'Floating Shelf / Mantel',
  'wall-art-signage': 'Wall Art / Signage',
  'table-bases': 'Table Base',
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

function toIsoDate(v: unknown): string {
  // gray-matter parses YAML dates into Date objects
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10)
  const s = str(v)
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ''
}

/** Media paths from Pages CMS are site-root relative (/media/...). Normalise just in case. */
function mediaPath(v: unknown): string {
  const s = str(v)
  if (!s) return ''
  if (/^https?:\/\//.test(s)) return s
  return '/' + s.replace(/^\/+/, '').replace(/^public\//, '')
}

function pieceLink(slug: string): ProjectLink | undefined {
  if (!slug) return undefined
  const product = products.find((p) => p.slug === slug)
  return { label: PIECE_LABELS[slug] ?? product?.name ?? slug, href: product ? `/${product.slug}` : undefined }
}

function speciesLink(name: string): ProjectLink | undefined {
  if (!name) return undefined
  const key = name.toLowerCase().replace(/[^a-z]/g, '')
  const match = woodSpeciesData.find(
    (s) => s.name.toLowerCase().replace(/[^a-z]/g, '') === key || s.slug.replace(/-/g, '') === key
  )
  return { label: name, href: match ? `/wood-species/${match.slug}` : undefined }
}

function locationLink(slug: string): ProjectLink | undefined {
  const loc = locations.find((l) => l.slug === slug)
  return loc ? { label: `${loc.city}, ${loc.state}`, href: `/locations/${loc.slug}` } : undefined
}

function toExcerpt(markdown: string, max = 160): string {
  const text = markdown
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`~\[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : text
}

function parseProject(file: string): Project | null {
  const slug = file.replace(/\.md$/, '')
  const raw = fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8')
  const { data, content } = matter(raw)

  const project: Project = {
    slug,
    title: str(data.title),
    date: toIsoDate(data.date),
    published: data.published !== false,
    thumbnail: mediaPath(data.thumbnail),
    video: mediaPath(data.video),
    captions: mediaPath(data.captions) || undefined,
    pieceType: pieceLink(str(data.pieceType)),
    woodSpecies: speciesLink(str(data.woodSpecies)),
    location: locationLink(str(data.location)),
    dimensions: str(data.dimensions) || undefined,
    bodyHtml: content.trim() ? (marked.parse(content, { async: false }) as string) : '',
    excerpt: toExcerpt(content),
  }

  const missing = (['title', 'date', 'thumbnail', 'video'] as const).filter((k) => !project[k])
  if (missing.length) {
    // One bad entry should never break the whole build
    console.warn(`[projects] Skipping content/projects/${file}: missing ${missing.join(', ')}`)
    return null
  }
  return project
}

let cache: Project[] | null = null

/** All visible projects, newest first. */
export function getProjects(): Project[] {
  if (cache && !SHOW_UNPUBLISHED) return cache
  if (!fs.existsSync(PROJECTS_DIR)) return []

  const projects = fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map(parseProject)
    .filter((p): p is Project => p !== null && (p.published || SHOW_UNPUBLISHED))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))

  cache = projects
  return projects
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug)
}

export function formatProjectDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
