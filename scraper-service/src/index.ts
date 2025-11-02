#!/usr/bin/env node
import 'dotenv/config';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { scrapeYellowPages } from './providers/yellowpages.js';
import { toStrapiPayload } from './normalize/normalizer.js';
import { ensureCategory, upsertListing, uploadExternalImage } from './strapi/client.js';
import { logger } from './lib/logger.js';
import { DedupeStore } from './dedupe/store.js';

const argv = await yargs(hideBin(process.argv))
  .option('source', { type: 'string', choices: ['yellowpages', 'yelp', 'fresha'], demandOption: true })
  .option('city', { type: 'string', demandOption: true })
  .option('state', { type: 'string' })
  .option('country', { type: 'string', default: 'CA' })
  .option('category', { type: 'string', demandOption: true })
  .option('maxPages', { type: 'number', default: 1 })
  .option('browserFallback', { type: 'boolean', default: false })
  .option('ignoreDedupe', { type: 'boolean', default: false })
  .option('resetDedupe', { type: 'boolean', default: false })
  .option('dedupePath', { type: 'string', default: '.cache/seen.yaml' })
  .option('noUpload', { type: 'boolean', default: false })
  .parse();

async function run() {
  const store = new DedupeStore(String(argv.dedupePath));
  await store.init(Boolean(argv.resetDedupe));
  let categoryId: number | undefined;
  try {
    categoryId = await ensureCategory(String(argv.category));
  } catch (e: any) {
    logger.warn({ err: e?.message }, 'skipping categories (endpoint missing or unauthorized)');
    categoryId = undefined;
  }
  let count = 0;
  if (argv.source === 'yellowpages') {
    for await (const page of scrapeYellowPages({ city: String(argv.city), state: argv.state as string | undefined, category: String(argv.category), maxPages: Number(argv.maxPages), useBrowser: Boolean(argv.browserFallback) })) {
      for (const item of page.items) {
        try {
          const dedupeKey = store.key([
            item.title || '', item.phone || '', item.addressLine1 || '', item.city || '', item.website || '', item.detailUrl || ''
          ]);
          if (!argv.ignoreDedupe && store.has(dedupeKey)) { continue; }
          const payload = toStrapiPayload(item, categoryId);
          // Upload external image instead of hotlinking
          let featuredImageId: number | undefined;
          if (!argv.noUpload && item.imageUrl && /^https?:\/\//i.test(item.imageUrl)) {
            featuredImageId = await uploadExternalImage(item.imageUrl, payload.slug);
          }
          const createPayload = featuredImageId ? { ...payload, featuredImage: featuredImageId } : payload;
          logger.debug({ slug: createPayload.slug }, 'upserting listing');
          await upsertListing(createPayload);
          store.add(dedupeKey);
          count++;
        } catch (err: any) {
          logger.warn({ err: err.message, item: item.title }, 'failed to upsert listing');
        }
      }
      logger.info({ page: page.page, items: page.items.length }, 'processed page');
    }
  } else {
    logger.error('Provider not implemented yet');
    process.exitCode = 2;
  }
  logger.info({ insertedOrFound: count }, 'done');
}

run().catch((err) => {
  logger.error({ err: err.message }, 'fatal error');
  process.exit(1);
});


