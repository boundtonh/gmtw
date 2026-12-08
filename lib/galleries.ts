// Gallery photos are managed in Pages CMS (see /.pages.yml → "Galleries") and
// stored as JSON in content/galleries. These helpers turn that data into the
// { src, alt } shape the gallery components use.

export interface GalleryImage {
  src: string
  alt: string
}

export interface BaseImage extends GalleryImage {
  label: string
}

interface RawImage {
  image?: string
  alt?: string
  name?: string
}

/** Pages CMS may store paths with or without a leading slash — normalise to /path. */
function mediaPath(v: string | undefined): string {
  const s = (v ?? '').trim()
  if (!s) return ''
  if (/^https?:\/\//.test(s)) return s
  return '/' + s.replace(/^\/+/, '').replace(/^public\//, '')
}

/** Skips entries without a photo so one half-filled row can't break a page. */
export function galleryImages(data: { images?: RawImage[] }): GalleryImage[] {
  return (data.images ?? [])
    .map((i) => ({ src: mediaPath(i.image), alt: (i.alt ?? '').trim() }))
    .filter((i) => i.src)
}

export function baseImages(list: RawImage[] | undefined): BaseImage[] {
  return (list ?? [])
    .map((i) => ({ src: mediaPath(i.image), alt: (i.alt ?? '').trim(), label: (i.name ?? '').trim() }))
    .filter((i) => i.src)
}
