'use client'

import { Link, useConfig, useListDrawerContext } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { type MouseEvent, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import './PhotoPreview.css'

type Size = { url?: string | null }
type Photo = {
  url?: string | null
  filename?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  sizes?: Record<string, Size | undefined>
}

// The list row and the picker drawer both react to clicks, so keep ours to ourselves.
const stop = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}

export function PhotoPreviewCell({ rowData, link, collectionSlug }: DefaultCellComponentProps) {
  const photo = rowData as Photo & { id?: number | string }
  const [open, setOpen] = useState(false)
  const { drawerSlug, onSelect } = useListDrawerContext()
  const { config } = useConfig()
  const full = photo.sizes?.xlarge?.url || photo.sizes?.large?.url || photo.url
  const thumb = photo.sizes?.thumb?.url || photo.url

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
      }
    }
    // Capture, so Escape closes the preview before it closes the picker drawer.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open])

  if (!full) return null

  const image = thumb ? <img src={thumb} alt="" /> : null
  const openPreview = (event: MouseEvent) => {
    stop(event)
    setOpen(true)
  }

  // Payload makes the first column the one you click to open (list) or pick (picker).
  // If this column ends up first, keep that job on the thumbnail and preview from the icon.
  let thumbnail
  if (link && drawerSlug) {
    thumbnail = (
      <button
        type="button"
        className="photo-preview__thumb"
        aria-label={`Choose ${photo.filename ?? 'photo'}`}
        onClick={() => onSelect?.({ collectionSlug, doc: photo as never, docID: photo.id as never })}
      >
        {image}
      </button>
    )
  } else if (link) {
    thumbnail = (
      <Link
        className="photo-preview__thumb"
        aria-label={`Edit ${photo.filename ?? 'photo'}`}
        href={`${config.routes.admin}/collections/${collectionSlug}/${photo.id}`}
      >
        {image}
      </Link>
    )
  } else {
    thumbnail = (
      <button type="button" className="photo-preview__thumb photo-preview__thumb--zoom" tabIndex={-1} onClick={openPreview}>
        {image}
      </button>
    )
  }

  return (
    <>
      <span className="photo-preview__trigger">
        {thumbnail}
        <button
          type="button"
          className="photo-preview__icon"
          aria-label={`Preview ${photo.filename ?? 'photo'}`}
          onClick={openPreview}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />
          </svg>
        </button>
      </span>
      {open
        ? createPortal(
            <div
              className="photo-preview__overlay"
              role="dialog"
              aria-modal="true"
              aria-label={photo.filename ?? 'Photo preview'}
              onClick={(event) => {
                stop(event)
                setOpen(false)
              }}
            >
              <img className="photo-preview__image" src={full} alt={photo.alt ?? ''} />
              <div className="photo-preview__bar" onClick={(event) => event.stopPropagation()}>
                <span>
                  {photo.filename}
                  {photo.width && photo.height ? ` · ${photo.width} × ${photo.height}` : ''}
                </span>
                {photo.url ? (
                  <a href={photo.url} target="_blank" rel="noreferrer">
                    Open original
                  </a>
                ) : null}
                <button type="button" onClick={(event) => (stop(event), setOpen(false))}>
                  Close
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
