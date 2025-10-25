# BeautyHub Scraper Service

## Usage

Env:

```
STRAPI_API_URL=http://localhost:1337
STRAPI_API_TOKEN=...
HTTP_PROXY=
```

Build:

```
npm run build
```

Run (YellowPages Montreal hair salons):

```
node dist/index.js --source=yellowpages --city="Montreal" --state=QC --country=CA --category="Hairdressers & Beauty Salons" --maxPages=2
```

## Notes
- Uses HTTP parsing with Cheerio; Playwright installed for future fallbacks.
- Posts normalized listings to Strapi Admin REST.

