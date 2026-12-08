import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Container } from '@/components/layout/Container'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ProjectVideo } from '@/components/projects/ProjectVideo'
import { ShareButton } from '@/components/projects/ShareButton'
import { buildMetadata } from '@/lib/seo'
import { formatProjectDate, getProject, getProjects } from '@/lib/projects'

// "How it's made" videos for customers who purchased a piece.
// Unlisted: not in the nav, sitemap or search results — shared by direct link.

interface PageProps {
  params: { slug: string }
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://greenmountaintable.com'
const abs = (p: string) => (/^https?:\/\//.test(p) ? p : `${SITE_URL}${p}`)

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }))
}

export const dynamicParams = false

export function generateMetadata({ params }: PageProps): Metadata {
  const project = getProject(params.slug)
  if (!project) return {}

  const description = project.excerpt || `See how this ${project.pieceType?.label.toLowerCase() ?? 'piece'} was made at Green Mountain Tableworx.`
  const base = buildMetadata({
    title: `How It's Made: ${project.title} | Green Mountain Tableworx`,
    description,
    path: `/projects/${project.slug}`,
  })

  return {
    ...base,
    robots: { index: false, follow: false },
    // Rich preview when the customer shares the link in a text or on social
    openGraph: {
      ...base.openGraph,
      type: 'video.other',
      images: [{ url: abs(project.thumbnail), alt: project.title }],
      videos: [{ url: abs(project.video), type: 'video/mp4', width: 1080, height: 1920 }],
    },
  }
}

export default function ProjectPage({ params }: PageProps) {
  const project = getProject(params.slug)
  if (!project) notFound()

  const details = [
    project.pieceType && { term: 'Piece', value: project.pieceType.label },
    project.woodSpecies && { term: 'Wood species', value: project.woodSpecies.label },
    project.dimensions && { term: 'Dimensions', value: project.dimensions },
    project.location && { term: 'Made at', value: `Our ${project.location.label} shop` },
  ].filter((d): d is { term: string; value: string } => Boolean(d))

  return (
    // Top padding clears the fixed header (and mobile TopBanner)
    <section className="min-h-screen bg-gmt-cream pb-16 pt-[138px] md:pb-24 lg:pt-[137px]">
      <Container>
        <Link
          href="/projects"
          className="inline-flex min-h-[44px] items-center gap-2 font-body text-sm text-gmt-stone transition-colors duration-200 hover:text-gmt-green"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          All projects
        </Link>

        <div className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-[440px_1fr] lg:gap-16">
          <ProjectVideo src={project.video} poster={project.thumbnail} title={project.title} captions={project.captions} />

          <div className="lg:pt-4">
            <SectionLabel>How It&apos;s Made</SectionLabel>
            <h1 className="font-display text-4xl leading-tight text-gmt-forest md:text-5xl">{project.title}</h1>
            <p className="mt-3 font-body text-sm text-gmt-stone">
              <time dateTime={project.date}>{formatProjectDate(project.date)}</time>
            </p>

            {details.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-gmt-charcoal/10 py-6">
                {details.map((d) => (
                  <div key={d.term}>
                    <dt className="font-body text-xs uppercase tracking-[0.12em] text-gmt-stone">{d.term}</dt>
                    <dd className="mt-1 font-body text-base text-gmt-charcoal">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {project.bodyHtml && (
              <div
                className="mt-8 max-w-prose space-y-4 font-body text-base leading-relaxed text-gmt-charcoal/90 [&_a]:text-gmt-green [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_strong]:font-semibold [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: project.bodyHtml }}
              />
            )}

            <ShareButton
              title={project.title}
              text={`See how this ${project.pieceType?.label.toLowerCase() ?? 'piece'} was made by Green Mountain Tableworx`}
              className="mt-10"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
