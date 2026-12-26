import { readdirSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Public address, with the final slash. The only line to change for a new domain:
// share tags, sitemap.xml and robots.txt all use it.
const SITE = 'https://raed-brini.github.io/infoclub/';

const siteFiles: Plugin = {
  name: 'site-files',
  transformIndexHtml: { order: 'pre', handler: html => html.replaceAll('%SITE%', SITE) },
  generateBundle() {
    // Lessons live behind #, which search engines ignore: the sitemap lists the home page and the PDFs, which Google can read.
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` });
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE, ...pdfs()].map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n` });
  },
};
const pdfs = () => (['fr', 'en'] as const).flatMap(l => readdirSync(`public/pdf/${l}`).filter(f => f.endsWith('.pdf')).sort().map(f => `${SITE}pdf/${l}/${f}`));

// Relative base: the build works on any GitHub Pages path or custom domain.
export default defineConfig({ base: './', plugins: [react(), siteFiles] });
