import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Category } from './categories'
import Lightbox from './Lightbox'
import { photos } from './photos'

export default function Gallery({ category }: { category: Category }) {
  // Index of the photo open in the lightbox, or null when it's closed
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const gridRef = useRef<HTMLUListElement>(null)

  // Return focus to the tile of the last photo viewed, scrolling it into view.
  // The lightbox is removed first because the page behind it can't take focus.
  function close() {
    const lastViewed = openIndex
    flushSync(() => setOpenIndex(null))
    if (lastViewed !== null) gridRef.current?.querySelectorAll('button')[lastViewed]?.focus()
  }

  return (
    <main className="gallery">
      <h2 className="gallery__title" style={{ fontFamily: category.font }}>
        {category.label}
      </h2>

      {photos.length === 0 ? (
        <p className="gallery__empty">No photos yet</p>
      ) : (
        <ul ref={gridRef} className="gallery__grid">
          {photos.map((photo, i) => (
            <li key={photo.src}>
              {/* The image's alt text doubles as the button's label */}
              <button type="button" className="gallery__tile" onClick={() => setOpenIndex(i)}>
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {openIndex !== null && (
        <Lightbox
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={close}
        />
      )}
    </main>
  )
}
