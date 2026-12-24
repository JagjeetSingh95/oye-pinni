// Runs after the build. Writes the finished page into index.html, so search engines
// and link previews get everything without running JavaScript.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const server = await import(pathToFileURL('dist-server/entry-server.js').href)
const page = readFileSync('dist/index.html', 'utf8')
const out = page
  .replace('<!--head-->', () => server.headTags())
  .replace('<div id="root"></div>', () => `<div id="root">${server.render()}</div>`)
if (out.includes('<!--head-->') || out.includes('<div id="root"></div>')) throw new Error('Prerender failed')

writeFileSync('dist/index.html', out)
writeFileSync('dist/robots.txt', server.robots)
writeFileSync('dist/sitemap.xml', server.sitemap())
rmSync('dist-server', { recursive: true })
console.log('Prerendered index.html, robots.txt and sitemap.xml')
