import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getSeoPages } from '../src/data/landingPages.ts'
import { absoluteAssetUrl, absolutePageUrl, readSiteEnv } from './site-env.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const { siteUrl, gscVerification, bingVerification } = readSiteEnv()

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function faqJsonLd(faq) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  })
}

function upsertTag(html, pattern, tag) {
  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

function render(page) {
  const pageUrl = absolutePageUrl(siteUrl, page.path)
  const imageUrl = absoluteAssetUrl(siteUrl, 'og.jpg')
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
    )

  html = upsertTag(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${pageUrl}" />`)
  html = upsertTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
  )
  html = upsertTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
  )
  html = upsertTag(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${pageUrl}" />`)
  html = upsertTag(
    html,
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${imageUrl}" />`,
  )

  if (gscVerification) {
    html = upsertTag(
      html,
      /<meta\s+name="google-site-verification"\s+content="[^"]*"\s*\/>/,
      `<meta name="google-site-verification" content="${escapeHtml(gscVerification)}" />`,
    )
  }
  if (bingVerification) {
    html = upsertTag(
      html,
      /<meta\s+name="msvalidate\.01"\s+content="[^"]*"\s*\/>/,
      `<meta name="msvalidate.01" content="${escapeHtml(bingVerification)}" />`,
    )
  }

  const jsonLd = `<script type="application/ld+json">${faqJsonLd(page.faq)}</script>`
  html = html.replace('</head>', `    ${jsonLd}\n  </head>`)
  return html
}

for (const page of getSeoPages()) {
  const html = render(page)
  if (page.path === '/') {
    writeFileSync(join(dist, 'index.html'), html)
    continue
  }
  const dir = join(dist, page.path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
