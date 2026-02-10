import OpenAI from 'openai';
import { writeFileSync, unlinkSync, statSync, createReadStream } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Simple slugify to avoid ESM issues
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/[\s_-]+/g, '-') // Replace spaces/underscores with single dash
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing dashes
}

interface GeneratePostOptions {
  topic?: string;
  minWords?: number;
  maxWords?: number;
  brandVoice?: string;
  audience?: string;
  language?: string;
}

export async function generateBlogPost(strapi: any, options: GeneratePostOptions = {}) {
  const {
    topic,
    minWords = 700,
    maxWords = 1200,
    brandVoice = 'Expert, friendly, concrete; avoid fluff',
    audience = 'Beauty enthusiasts and salon owners',
    language = 'en',
  } = options;

  const system = `You are a beauty blog writer. Voice: ${brandVoice}. Audience: ${audience}. Language: ${language}. Write Markdown only, no HTML.`;
  const userPrompt = `Write a blog post about: ${topic || 'a trending beauty topic in skincare or haircare'}. Min ${minWords} max ${maxWords} words. Provide a short SEO excerpt. Provide a concise DALL·E prompt for the featured image.`;

  const schema: any = {
    type: 'json_schema',
    json_schema: {
      name: 'Post',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          excerpt: { type: 'string' },
          content_markdown: { type: 'string' },
          image_prompt: { type: 'string' },
        },
        required: ['title', 'content_markdown'],
      },
    },
  };

  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userPrompt },
    ],
    response_format: schema,
  } as any);

  const content = resp.choices?.[0]?.message?.content ?? '{}';
  let data: any;
  try {
    data = JSON.parse(content);
  } catch {
    data = {};
  }

  const title: string = data.title || 'Untitled';
  const slug = slugify(title);

  // Generate featured image with DALL·E
  let featuredImageId: number | null = null;
  try {
    const imagePrompt = data.image_prompt || `Beauty blog hero image for: ${title}`;
    const img = await openai.images.generate({
      model: 'dall-e-3',
      prompt: imagePrompt,
      size: '1024x1024',
      response_format: 'b64_json',
    } as any);

    const b64 = img.data?.[0]?.b64_json as string | undefined;
    if (b64) {
      const buffer = Buffer.from(b64, 'base64');
      const filename = `${slug}-${Date.now()}.png`;
      
      // Write buffer to temporary file
      const tempPath = join(tmpdir(), filename);
      console.log(`Writing temp image to: ${tempPath}`);
      writeFileSync(tempPath, buffer);
      console.log(`Temp file written, size: ${buffer.length} bytes`);
      
      try {
        // Upload using Strapi's upload service
        console.log('Uploading to Strapi...');
        
        // Create a file object that matches Koa's multipart format
        const fileData = {
          size: buffer.length,
          filepath: tempPath,
          newFilename: filename,
          mimetype: 'image/png',
          mtime: new Date().toISOString(),
          originalFilename: filename,
        };
        
        const uploaded = await strapi.plugins.upload.services.upload.upload({
          data: {},
          files: fileData,
        });
        
        console.log('Upload result:', uploaded);
        featuredImageId = uploaded?.[0]?.id ?? null;
        console.log(`Featured image ID: ${featuredImageId}`);
      } finally {
        // Clean up temp file
        try { 
          unlinkSync(tempPath);
          console.log('Temp file cleaned up');
        } catch (e) {
          console.log('Failed to clean up temp file:', e);
        }
      }
    } else {
      console.log('No b64 data received from DALL·E');
    }
  } catch (error: any) {
    console.error('Failed to generate image:', error.message);
    console.error('Full error:', error);
  }

  // Create the post
  const post = await strapi.entityService.create('api::post.post', {
    data: {
      title,
      slug,
      excerpt: data.excerpt || '',
      content: data.content_markdown || '',
      featuredImage: featuredImageId,
      publishedAt: null, // draft
    },
  });

  return post;
}

export async function revisePost(strapi: any, postId: number | string, instructions: string) {
  const post = await strapi.entityService.findOne('api::post.post', postId, {
    fields: ['title', 'excerpt', 'content'],
  });

  const prompt = `Revise the following Markdown post. Instructions: ${instructions}\n\n---\n\n${post.content}`;
  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'Return Markdown only.' },
      { role: 'user', content: prompt },
    ],
  });

  const content = resp.choices?.[0]?.message?.content ?? post.content;
  const updated = await strapi.entityService.update('api::post.post', postId, {
    data: { content },
  });

  return updated;
}

