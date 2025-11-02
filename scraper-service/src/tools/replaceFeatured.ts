#!/usr/bin/env node
import 'dotenv/config';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { uploadExternalImage, findUploadFilesByName, listListingsByFeaturedImageId, updateListingFeaturedImage } from '../strapi/client.js';
import { logger } from '../lib/logger.js';
import { promises as fs } from 'fs';

declare const fetch: typeof global.fetch;

const argv = await yargs(hideBin(process.argv))
  .option('filenames', { type: 'array', demandOption: true, describe: 'List of media filenames to replace (exact match)' })
  .option('placeholderUrl', { type: 'string', default: process.env.PUBLIC_SITE_URL ? `${process.env.PUBLIC_SITE_URL}/salon-placeholder.svg` : 'http://localhost:3000/salon-placeholder.svg' })
  .option('placeholderFile', { type: 'string', describe: 'Local file path to placeholder (mounted into container)' })
  .option('placeholderId', { type: 'number', describe: 'Existing Strapi upload file id to use as placeholder' })
  .option('placeholderName', { type: 'string', describe: 'Existing Strapi upload file name to use as placeholder' })
  .parse();

async function run() {
  const names = (argv.filenames as string[]).map(String);
  const phUrl = argv.placeholderUrl ? String(argv.placeholderUrl) : undefined;
  const phFile = argv.placeholderFile ? String(argv.placeholderFile) : undefined;
  const phId = typeof argv.placeholderId === 'number' ? Number(argv.placeholderId) : undefined;
  const phName = argv.placeholderName ? String(argv.placeholderName) : undefined;
  logger.info({ names, placeholderUrl: phUrl, placeholderFile: phFile, placeholderId: phId, placeholderName: phName }, 'starting featured image replacement');

  let placeholderId: number | undefined;
  if (typeof phId === 'number' && Number.isFinite(phId)) {
    placeholderId = phId;
  } else if (phName) {
    const files = await findUploadFilesByName(phName);
    placeholderId = files?.[0]?.id ? Number(files[0].id) : undefined;
  } else if (phFile) {
    // Upload local file directly
    const base = process.env.STRAPI_API_URL || 'http://localhost:1337';
    const token = process.env.STRAPI_API_TOKEN || '';
    const buf = await fs.readFile(phFile);
    const ext = (phFile.split('.').pop() || 'svg').toLowerCase();
    const type = ext === 'svg' ? 'image/svg+xml' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const fd = new FormData();
    const blob = new Blob([buf], { type });
    fd.append('files', blob, `salon-placeholder.${ext}`);
    const up = await fetch(base + '/api/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd as any });
    if (!up.ok) throw new Error(`upload failed: ${up.status}`);
    const json = await up.json();
    placeholderId = Array.isArray(json) ? json[0]?.id : json?.id;
  } else if (phUrl) {
    placeholderId = await uploadExternalImage(phUrl, 'salon-placeholder');
  }
  if (!placeholderId) throw new Error('Failed to upload placeholder');
  logger.info({ placeholderId }, 'placeholder uploaded/ensured');

  let totalListings = 0;
  for (const name of names) {
    const files = await findUploadFilesByName(name);
    if (!files.length) { logger.warn({ name }, 'no matching upload files'); continue; }
    for (const file of files) {
      const fileId = Number(file.id || file?.documentId || 0) || file?.id;
      const listings = await listListingsByFeaturedImageId(fileId);
      for (const l of listings) {
        try {
          await updateListingFeaturedImage(Number(l.id), placeholderId);
          totalListings++;
        } catch (e: any) {
          logger.warn({ listingId: l.id, err: e?.message }, 'failed to update featured image');
        }
      }
      logger.info({ name, fileId, updated: listings.length }, 'replaced featured images for file');
    }
  }
  logger.info({ totalListings }, 'done');
}

run().catch((e) => { logger.error({ err: e?.message }, 'fatal'); process.exit(1); });


