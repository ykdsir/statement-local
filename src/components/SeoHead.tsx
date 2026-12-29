import { useEffect } from 'react'
import { assetUrl, pageUrl } from '../config/site'
import type { FaqItem } from '../content/faq'
import { FaqJsonLd } from './FaqList'

interface SeoHeadProps {
  title: string
  description: string
  path: string
  faq: FaqItem[]
}

function upsertMeta(selector: string, create: () => HTMLElement, apply: (element: HTMLElement) => void) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = create()
    document.head.append(element)
  }
  apply(element as HTMLElement)
}

export function SeoHead({ title, description, path, faq }: SeoHeadProps) {
  useEffect(() => {
    const canonical = pageUrl(path)
    document.title = title

    upsertMeta(
      'meta[name="description"]',
      () => {
        const meta = document.createElement('meta')
        meta.setAttribute('name', 'description')
        return meta
      },
      (element) => element.setAttribute('content', description),
    )

    upsertMeta(
      'link[rel="canonical"]',
      () => {
        const link = document.createElement('link')
        link.setAttribute('rel', 'canonical')
        return link
      },
      (element) => element.setAttribute('href', canonical),
    )

    upsertMeta(
      'meta[property="og:title"]',
      () => {
        const meta = document.createElement('meta')
        meta.setAttribute('property', 'og:title')
        return meta
      },
      (element) => element.setAttribute('content', title),
    )

    upsertMeta(
      'meta[property="og:description"]',
      () => {
        const meta = document.createElement('meta')
        meta.setAttribute('property', 'og:description')
        return meta
      },
      (element) => element.setAttribute('content', description),
    )

    upsertMeta(
      'meta[property="og:url"]',
      () => {
        const meta = document.createElement('meta')
        meta.setAttribute('property', 'og:url')
        return meta
      },
      (element) => element.setAttribute('content', canonical),
    )

    upsertMeta(
      'meta[property="og:image"]',
      () => {
        const meta = document.createElement('meta')
        meta.setAttribute('property', 'og:image')
        return meta
      },
      (element) => element.setAttribute('content', assetUrl('og.jpg')),
    )
  }, [title, description, path])

  return <FaqJsonLd items={faq} />
}
