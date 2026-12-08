import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { Container } from '@/components/layout/Container'
import { ProjectGrid } from '@/components/projects/ProjectGrid'
import { buildMetadata } from '@/lib/seo'
import { getProjects } from '@/lib/projects'

// Unlisted "How it's made" library — not in the nav, sitemap or search results.

export const metadata: Metadata = {
  ...buildMetadata({
    title: "How It's Made | Green Mountain Tableworx",
    description: 'Behind-the-scenes videos of custom live edge, river & ocean pieces being built by Green Mountain Tableworx.',
    path: '/projects',
  }),
  robots: { index: false, follow: false },
}

export default function ProjectsPage() {
  const projects = getProjects()

  return (
    <>
      <PageHero
        label="How It's Made"
        heading="Behind the build"
        subheading="Watch your piece come to life — from raw slab to finished furniture."
      />

      <section className="bg-gmt-offwhite py-12 md:py-20">
        <Container className="px-1 md:px-12 xl:px-24">
          {projects.length > 0 ? (
            <ProjectGrid projects={projects} headingLevel="h2" />
          ) : (
            <div className="px-6 py-16 text-center">
              <h2 className="font-display text-3xl text-gmt-forest md:text-4xl">Videos coming soon</h2>
              <p className="mx-auto mt-4 max-w-md font-body text-gmt-stone">
                We&apos;re filming our latest builds. Check back soon.
              </p>
            </div>
          )}
        </Container>
      </section>
    </>
  )
}
