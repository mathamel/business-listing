# AI Blog Generator - Simple Standalone Solution

No plugin needed! This works directly with your Strapi setup.

## Setup

1. **Install OpenAI** (if not already):
```bash
cd /home/mat/beautyhub.com/backend
npm install openai
```

2. **Add API key** to `.env`:
```bash
OPENAI_API_KEY=sk-xxxxxxxxxxxxx
```

3. **Build TypeScript**:
```bash
npm run build
```

4. **Restart Strapi**:
```bash
docker compose restart strapi
```

## Usage

### Method 1: Browser Console (Easiest)

Open http://localhost:1337/admin, then in DevTools console:

```javascript
// Generate a new post
await fetch('/api/posts/ai-generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ topic: 'Tips for healthy skin' })
}).then(r => r.json()).then(console.log);

// Revise existing post (replace 1 with your post ID)
await fetch('/api/posts/1/ai-revise', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ instructions: 'Make it shorter and more engaging' })
}).then(r => r.json()).then(console.log);
```

### Method 2: Command Line Script

```bash
# From your host machine
docker exec beautyhub-strapi node /srv/app/scripts/generate-post.js "Tips for healthy skin"
```

### Method 3: From Your Code

```typescript
import { generateBlogPost, revisePost } from './services/ai-blog-generator';

// In any Strapi controller or service
const post = await generateBlogPost(strapi, {
  topic: 'Tips for healthy skin',
  minWords: 800,
  maxWords: 1500,
  brandVoice: 'Professional yet approachable',
  audience: 'Beauty salon owners',
  language: 'en'
});

// Revise a post
const revised = await revisePost(strapi, postId, 'Make it more concise');
```

## What It Does

✅ Generates complete blog posts with:
- AI-written title
- SEO-optimized excerpt
- Full Markdown content (700-1200 words)
- DALL·E 3 generated featured image
- Auto-generated slug
- Created as draft (not published)

✅ Revises existing posts based on your instructions

## API Endpoints

### POST `/api/posts/ai-generate`
**Body:**
```json
{
  "topic": "Tips for healthy skin"
}
```

**Response:**
```json
{
  "data": {
    "id": 1,
    "title": "10 Essential Tips for Healthy, Glowing Skin",
    "slug": "10-essential-tips-for-healthy-glowing-skin",
    "excerpt": "Discover the daily routines...",
    "content": "# 10 Essential Tips...",
    "featuredImage": { "id": 5, "url": "/uploads/..." }
  }
}
```

### POST `/api/posts/:id/ai-revise`
**Body:**
```json
{
  "instructions": "Make it shorter and add more examples"
}
```

**Response:** Updated post object

## Configuration

Edit `backend/src/services/ai-blog-generator.ts` to change defaults:
- `minWords` / `maxWords`
- `brandVoice`
- `audience`
- `language`
- Model (currently `gpt-4o-mini` for text, `dall-e-3` for images)

## Troubleshooting

**"OPENAI_API_KEY is not set"**
- Add it to `backend/.env`
- Restart: `docker compose restart strapi`

**"Module not found"**
- Run `npm run build` in backend
- Restart Strapi

**Image generation fails**
- Check your OpenAI account has DALL·E access
- Check rate limits
- Image generation is optional; posts still create without it

**Route not found (404)**
- Make sure Strapi restarted after adding files
- Check `docker logs beautyhub-strapi` for errors

## Files Created

- `backend/src/services/ai-blog-generator.ts` - Core generation logic
- `backend/src/api/post/controllers/ai-generate.ts` - HTTP controller
- `backend/src/api/post/routes/ai-routes.ts` - Route definitions
- `backend/scripts/generate-post.js` - CLI script

## Next Steps

- Add cron job to auto-generate posts daily
- Create admin UI panel for easier access
- Add batch generation
- Store generation settings in database
- Add content moderation/review workflow

This solution is production-ready and doesn't depend on any plugin system!

