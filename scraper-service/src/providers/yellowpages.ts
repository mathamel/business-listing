import * as cheerio from 'cheerio';
import { fetchHtml } from '../fetch/http.js';
import { withBrowser } from '../fetch/browser.js';
import type { ProviderListing } from '../types.js';

function buildUrl(page: number, category: string, city: string, state?: string) {
  const cat = encodeURIComponent(category);
  const loc = encodeURIComponent(state ? `${city} ${state}` : city);
  return `https://www.yellowpages.ca/search/si/${page}/${cat}/${loc}`;
}

function cleanTitle(raw: string): string {
  let t = (raw || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/\(\d+\)/g, '').trim();
  const stop = [
    'read reviews', 'read review', 'read more', 'see more',
    'open until', 'open now', 'opening', 'opens at', 'opening at', 'closes at', 'closing soon', 'closed now'
  ];
  const lower = t.toLowerCase();
  let cut = t.length;
  for (const w of stop) {
    const i = lower.indexOf(w);
    if (i > -1) cut = Math.min(cut, i);
  }
  return t.slice(0, cut).trim();
}

function extractRedirect(href?: string): string | undefined {
  if (!href) return undefined;
  try {
    const u = new URL(href, 'https://www.yellowpages.ca');
    const r = u.searchParams.get('redirect');
    return r ? decodeURIComponent(r) : undefined;
  } catch { return undefined; }
}

function isBlockedImage(url?: string): boolean {
  if (!url) return true;
  const u = String(url);
  // Block only true placeholders/UI assets; allow merchant thumbnails (even if 'yp-serp-thumbnail')
  return /no-logo\.|logo-(en|fr)\.png|ypui-/i.test(u);
}

async function fetchDetails(url: string, useBrowser: boolean): Promise<Partial<ProviderListing>> {
  let html = '';
  async function loadWithBrowser() {
    return withBrowser(async (ctx) => {
      const page = await ctx.newPage();
      await page.route('**/*', (route) => {
        const type = route.request().resourceType();
        if (type === 'image' || type === 'font' || type === 'media') return route.abort();
        return route.continue();
      });
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      // Try to reveal phone number
      try {
        const trigger = page.locator('.mlr__item--phone a, a.jsMlrMenu:has-text("Phone Number")').first();
        await trigger.click({ timeout: 1500 });
        await page.waitForTimeout(300);
      } catch {}
      await page.waitForSelector('body', { timeout: 10000 }).catch(() => {});
      return page.content();
    });
  }
  try {
    if (useBrowser) html = await loadWithBrowser();
    else html = await fetchHtml(url);
  } catch (e) {
    if (!useBrowser) html = await loadWithBrowser(); else throw e;
  }
  let $ = cheerio.load(html);
  let summary: string | undefined;
  // Priority: dedicated description article
  const article = $('#promoText article[itemprop="description"]').first();
  if (article.length) {
    const cleaned = article.clone();
    cleaned.find('a.jsTeaser, span.visuallyHidden, [style*="display: none"]').remove();
    const txt = cleaned.text().replace(/\s+/g, ' ').trim();
    if (txt) summary = txt;
  }
  // Fallbacks: header-based and generic paragraph heuristics
  if (!summary) {
    const headers = $('h2').filter((_, el) => {
      const t = cheerio.load('<x>' + $(el).text() + '</x>')('x').text().toLowerCase();
      return t.includes('details') && t.includes('description') || t.includes('details');
    });
    const h = headers.first();
    const candidates: string[] = [];
    if (h.length) {
      candidates.push(h.parent().find('p').first().text().trim());
      candidates.push(h.nextAll('p').first().text().trim());
      candidates.push(h.parent().nextAll('p').first().text().trim());
    }
    if (!candidates.length) {
      candidates.push($('section p').first().text().trim());
      candidates.push($('p').first().text().trim());
    }
    summary = candidates.find((t) => t && t.length >= 60) || candidates.find((t) => t && t.length > 0) || undefined;
  }
  // If summary empty and we didn't use browser, attempt browser fetch once
  if (!summary && !useBrowser) {
    try { html = await loadWithBrowser(); $ = cheerio.load(html); summary = $('p').first().text().trim() || undefined; } catch {}
  }
  const phone = $('.mlr__submenu .mlr__sub-text').first().text().trim() || $('a[href^="tel:"]').first().text().trim() || undefined;
  const website = extractRedirect($('.mlr__item--website a').attr('href') || $('a[title*="Website"]').attr('href')) || undefined;
  // Prefer merchant logo/gallery, avoid UI/serp placeholders
  const candidates = [
    $('.merchant__logo img').attr('src') || $('.merchant__logo img').attr('data-src') || undefined,
    ...$('.merchant__images img, .merchant__media img, .merchant__gallery img, #gallery img')
      .map((_, el) => $(el).attr('src') || $(el).attr('data-src') || '')
      .get(),
    // generic fallback from page
    ...$('img').map((_, el) => $(el).attr('src') || $(el).attr('data-src') || '').get(),
  ].filter(Boolean) as string[];
  const img = candidates.find((s) => /\.(png|jpe?g|webp)$/i.test(s) && !isBlockedImage(s)) || undefined;
  return { summary, phone, website, imageUrl: img };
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
      const nameEl = $(el).find('a[href*="/bus/"], .listing__name--link');
      const title = nameEl.text().trim();
      const href = nameEl.attr('href');
      const detailUrl = href?.startsWith('http') ? href : href ? `https://www.yellowpages.ca${href}` : '';
      if (!title || !detailUrl) return;
      const phone = $(el).find('a[href^="tel:"]').first().text().trim();
      const addr1 = $(el).find('[itemprop="streetAddress"]').first().text().trim();
      const city = $(el).find('[itemprop="addressLocality"]').first().text().trim();
      const state = $(el).find('[itemprop="addressRegion"]').first().text().trim();
      const postal = $(el).find('[itemprop="postalCode"]').first().text().trim();
      const listImg = $(el).find('img').attr('src') || $(el).find('img').attr('data-src') || undefined;
      const img = !isBlockedImage(listImg) && /\.(png|jpe?g|webp)$/i.test(String(listImg || '')) ? listImg : undefined;
      items.push({
        source: 'yellowpages',
        title: cleanTitle(title),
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
    for (let i = 0; i < items.length; i++) {
      try {
        const extra = await fetchDetails(items[i].detailUrl, Boolean(opts.useBrowser));
        items[i] = { ...items[i], ...extra } as ProviderListing;
      } catch {}
    }
    yield { page, url, items };
  }
}


