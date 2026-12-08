import { ProjectTile } from '@/components/projects/ProjectTile'
import { formatProjectDate } from '@/lib/projects'
import type { Project } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ProjectGridProps {
  projects: Project[]
  /** Heading level for tile titles — h2 on the index page, h3 under a section heading */
  headingLevel?: 'h2' | 'h3'
  className?: string
}

/** Instagram explore-style grid of vertical project videos. */
export function ProjectGrid({ projects, headingLevel = 'h2', className }: ProjectGridProps) {
  return (
    <ul className={cn('grid grid-cols-2 gap-1 md:grid-cols-3 md:gap-2 lg:grid-cols-4', className)}>
      {projects.map((project, index) => (
        <li key={project.slug}>
          <ProjectTile
            slug={project.slug}
            title={project.title}
            dateIso={project.date}
            dateLabel={formatProjectDate(project.date)}
            thumbnail={project.thumbnail}
            video={project.video}
            headingLevel={headingLevel}
            priority={index < 4}
          />
        </li>
      ))}
    </ul>
  )
}
