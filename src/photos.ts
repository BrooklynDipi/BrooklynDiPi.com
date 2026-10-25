export type Photo = {
  src: string
  alt: string
}

// Every image dropped into src/gallery/ appears on the Gallery page. Vite finds
// them at build time, so adding or removing a photo needs no code change.
// Upper-case extensions are listed too because phones often save .JPG files.
const files = import.meta.glob<string>(
  './gallery/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
  { eager: true, import: 'default' },
)

/** "./gallery/sunset_at-the-pier.jpg" -> "sunset at the pier" */
function altFromPath(path: string) {
  const name = path.split('/').pop() ?? path
  return name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
}

// Sorted by file name, with numbers compared as numbers so 2 comes before 10.
// Prefix names (01-, 02-, ...) to choose the order.
export const photos: Photo[] = Object.keys(files)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((path) => ({ src: files[path], alt: altFromPath(path) }))
