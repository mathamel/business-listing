# BeautyHub Scraper Service

## Usage

Env:

```
STRAPI_API_URL=http://localhost:1337
STRAPI_API_TOKEN=...
HTTP_PROXY=
PUBLIC_SITE_URL=http://localhost:3000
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


Do it with the compose file I added.
Basic run (uses command baked in compose):
cd /home/mat/beautyhub.com/scraper-service
# put your STRAPI creds in .env here (you already did)
# TIP (Windows/WSL): if Strapi runs on your host, set:
# STRAPI_API_URL=http://host.docker.internal:1337
docker compose up --build

Daemon/background:
docker compose up -d --build
docker compose logs -f scraper

One-off with custom args (override city/category without editing compose):
cd /home/mat/beautyhub.com/scraper-service
docker compose run --rm scraper node dist/index.js \
  --source=yellowpages \
  --city="Montreal" --state=QC --country=CA \
  --category="Hairdressers & Beauty Salons" --maxPages=2