import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getSitemapPaths } from '../src/data/landingPages.ts'
import { absolutePageUrl, readSiteEnv } from './site-env.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { siteUrl } = readSiteEnv()
const paths = getSitemapPaths()

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (path) => `  <url>
    <loc>${absolutePageUrl(siteUrl, path)}</loc>
  </url>`,
  )
  .join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /

Sitemap: ${absolutePageUrl(siteUrl, '/sitemap.xml')}
`

writeFileSync(join(root, 'public', 'sitemap.xml'), xml)
writeFileSync(join(root, 'public', 'robots.txt'), robots)
console.log(`Wrote sitemap.xml and robots.txt for ${siteUrl} with ${paths.length} URLs`)
