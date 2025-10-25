import * as cheerio from 'cheerio';
import { fetchHtml } from '../fetch/http.js';
import { withBrowser } from '../fetch/browser.js';
import type { ProviderListing } from '../types.js';

function buildUrl(page: number, category: string, city: string, state?: string) {
  const cat = encodeURIComponent(category);
  const loc = encodeURIComponent(state ? `${city} ${state}` : city);
  return `https://www.yellowpages.ca/search/si/${page}/${cat}/${loc}`;
}

export async function* scrapeYellowPages(opts: { city: string; state?: string; category: string; maxPages?: number; useBrowser?: boolean }) {
  const max = Math.max(1, opts.maxPages || 1);
  for (let page = 1; page <= max; page++) {
    const url = buildUrl(page, opts.category, opts.city, opts.state);
    let html: string;
    try {
      html = await fetchHtml(url);
    } catch (e) {
      if (!opts.useBrowser) throw e;
      html = await withBrowser(async (ctx) => {
        const page = await ctx.newPage();
        await page.route('**/*', (route) => {
          const req = route.request();
          const type = req.resourceType();
          if (type === 'image' || type === 'font' || type === 'media') return route.abort();
          return route.continue();
        });
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForSelector('body', { timeout: 10000 }).catch(() => {});
        return page.content();
      });
    }
    const $ = cheerio.load(html);
    const cards = $('.listing, .result');
    if (cards.length === 0) break;
    const items: ProviderListing[] = [];
    cards.each((_, el) => {
      const nameEl = $(el).find('a[href*="/bus/"] , .listing__name--link');
      const title = nameEl.text().trim();
      const href = nameEl.attr('href');
      const detailUrl = href?.startsWith('http') ? href : href ? `https://www.yellowpages.ca${href}` : '';
      if (!title || !detailUrl) return;
      const phone = $(el).find('a[href^="tel:"]').first().text().trim();
      const addr1 = $(el).find('[itemprop="streetAddress"]').first().text().trim();
      const city = $(el).find('[itemprop="addressLocality"]').first().text().trim();
      const state = $(el).find('[itemprop="addressRegion"]').first().text().trim();
      const postal = $(el).find('[itemprop="postalCode"]').first().text().trim();
      const img = $(el).find('img').attr('src') || $(el).find('img').attr('data-src') || undefined;
      items.push({
        source: 'yellowpages',
        title,
        detailUrl,
        phone: phone || undefined,
        addressLine1: addr1 || undefined,
        city: city || undefined,
        state: state || undefined,
        postalCode: postal || undefined,
        country: 'CA',
        imageUrl: img,
        categoryText: opts.category,
      });
    });
    yield { page, url, items };
  }
}


