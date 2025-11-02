import got from 'got';
import { logger } from '../lib/logger.js';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
];

function randomUa() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

export async function fetchHtml(url: string): Promise<string> {
  const proxy = process.env.HTTP_PROXY;
  const start = Date.now();
  try {
    const text = await got(url, {
        headers: { 'user-agent': randomUa(), accept: 'text/html,application/xhtml+xml' },
      timeout: { request: 20000 },
        retry: { limit: 2, methods: ['GET'], statusCodes: [408, 429, 500, 502, 503, 504] },
        http2: false,
        followRedirect: true,
      dnsLookupIpVersion: 4,
        agent: proxy ? { http: proxy as any, https: proxy as any } : undefined,
      }).text();
    logger.debug({ url, ms: Date.now() - start }, 'fetched html');
    return text;
  } catch (err: any) {
    logger.warn({ url, err: err.message }, 'fetch failed');
    throw err;
  }
}


