import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type TouchEvent,
} from 'react'
import chevronLeftIcon from './icons/chevron-left.svg'
import chevronRightIcon from './icons/chevron-right.svg'
import closeIcon from './icons/close.svg'
import type { Photo } from './photos'

type Props = {
  photos: Photo[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}

// How far a finger has to travel sideways, in pixels, to count as a swipe
const SWIPE_DISTANCE = 50

const glyph = (icon: string) => ({ '--icon': `url("${icon}")` }) as CSSProperties

export default function Lightbox({ photos, index, onIndexChange, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchStartX = useRef<number | null>(null)
  const photo = photos[index]
  const count = photos.length

  // Wraps around, so "next" on the last photo goes back to the first
  const step = (delta: number) => onIndexChange((index + delta + count) % count)

  // A modal <dialog> dims the page, keeps keyboard focus inside and closes on Escape
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') step(-1)
    if (e.key === 'ArrowRight') step(1)
  }

  // Clicking the dark area around the photo closes it
  function handleClick(e: MouseEvent) {
    if (!(e.target as Element).closest('img, button')) onClose()
  }

  function handleTouchStart(e: TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current === null) return
    const distance = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) >= SWIPE_DISTANCE) step(distance < 0 ? 1 : -1)
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label="Photo viewer"
      // Escape: let React unmount the dialog rather than the browser closing it
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* The key change remounts the image, which replays the fade-in */}
      <img key={photo.src} className="lightbox__image" src={photo.src} alt={photo.alt} />

      <p className="lightbox__count" aria-live="polite">
        {index + 1} / {count}
      </p>

      <button type="button" className="icon-button lightbox__close" onClick={onClose} aria-label="Close" title="Close">
        <span className="glyph" style={glyph(closeIcon)} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            className="icon-button lightbox__arrow lightbox__arrow--prev"
            onClick={() => step(-1)}
            aria-label="Previous photo"
            title="Previous photo"
          >
            <span className="glyph" style={glyph(chevronLeftIcon)} />
          </button>
          <button
            type="button"
            className="icon-button lightbox__arrow lightbox__arrow--next"
            onClick={() => step(1)}
            aria-label="Next photo"
            title="Next photo"
          >
            <span className="glyph" style={glyph(chevronRightIcon)} />
          </button>
        </>
      )}
    </dialog>
  )
}
