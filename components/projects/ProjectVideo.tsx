interface ProjectVideoProps {
  src: string
  poster: string
  title: string
  captions?: string
}

/** Vertical (9:16) project video with native controls. Never autoplays with sound. */
export function ProjectVideo({ src, poster, title, captions }: ProjectVideoProps) {
  return (
    // Desktop: height capped to the viewport so the controls are always visible
    <div className="relative mx-auto aspect-[9/16] w-full max-w-[440px] overflow-hidden rounded-xl bg-black shadow-2xl lg:h-[min(782px,calc(100vh-240px))] lg:w-auto">
      <video
        controls
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={`Video: ${title}`}
        className="absolute inset-0 h-full w-full object-contain"
      >
        <source src={src} type="video/mp4" />
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        Your browser doesn&apos;t support embedded video.{' '}
        <a href={src} className="underline">
          Download the video
        </a>
        .
      </video>
    </div>
  )
}
