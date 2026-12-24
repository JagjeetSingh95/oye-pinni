import { localCities, products, shop, type Size } from './config'

/** Text and data that Google, WhatsApp, Instagram and others read. Used at build time only. */

const url = shop.url
const image = `${url}/og.jpg`

export const title = 'Oye Pinni! | Homemade Punjabi Pinni in Pure Desi Ghee'
export const description =
  'Homemade Punjabi pinnis in pure desi ghee, with no white sugar. Order on WhatsApp. Same-day delivery in Chandigarh, Mohali and Panchkula.'
const imageAlt = 'Oye Pinni! Homemade Punjabi pinnis with almonds on a brass plate'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Schema.org data. Built from config.ts, so prices here always match the shop. */
function schema() {
  const store = {
    '@type': 'OnlineStore',
    '@id': `${url}/#store`,
    name: 'Oye Pinni!',
    alternateName: ['Oye Pinni', 'ਓਏ ਪਿੰਨੀ'],
    url: `${url}/`,
    logo: `${url}/icon-512.png`,
    image,
    description,
    slogan: 'Nani taught Maa. Maa taught us.',
    telephone: `+${shop.whatsapp}`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: `+${shop.whatsapp}`,
      url: `https://wa.me/${shop.whatsapp}`,
      areaServed: 'IN',
      availableLanguage: ['en', 'hi', 'pa'],
    },
    areaServed: [...localCities.map((name) => ({ '@type': 'City', name })), { '@type': 'Country', name: 'India' }],
    ...(shop.social.length ? { sameAs: shop.social } : {}),
  }
  const site = {
    '@type': 'WebSite',
    '@id': `${url}/#website`,
    name: 'Oye Pinni!',
    alternateName: 'Oye Pinni',
    url: `${url}/`,
    inLanguage: 'en-IN',
    publisher: { '@id': `${url}/#store` },
  }
  const list = {
    '@type': 'ItemList',
    '@id': `${url}/#menu`,
    name: 'Oye Pinni! menu',
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: p.note ? `${p.name} ${p.note}` : p.name,
        description: `${p.ingredients}. Homemade by Oye Pinni!`,
        image: p.photo ? `${url}/${p.photo.replace(/^\.\//, '')}` : image,
        category: 'Punjabi sweets',
        brand: { '@type': 'Brand', name: 'Oye Pinni!' },
        offers: (Object.entries(p.prices) as [string, number][]).map(([size, price]) => ({
          '@type': 'Offer',
          name: `${Number(size) as Size} g pack`,
          sku: `${p.id}-${size}`,
          price,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          url: `${url}/#menu`,
          seller: { '@id': `${url}/#store` },
        })),
      },
    })),
  }
  return { '@context': 'https://schema.org', '@graph': [store, site, list] }
}

export function headTags(): string {
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    `<meta ${key}="${name}" content="${esc(content)}" />`
  return [
    meta('name', 'description', description),
    meta('name', 'robots', 'index, follow, max-image-preview:large'),
    `<link rel="canonical" href="${url}/" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Oye Pinni!'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', `${url}/`),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'og:image', image),
    meta('property', 'og:image:type', 'image/jpeg'),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', imageAlt),
    `<script type="application/ld+json">${JSON.stringify(schema()).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

export const robots = `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}/</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>
</urlset>
`
