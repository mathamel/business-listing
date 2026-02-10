#!/usr/bin/env node
/**
 * Generate AI blog posts from command line
 * Usage: node scripts/generate-post.js "Tips for healthy skin"
 */

const { default: Strapi } = require('@strapi/strapi');

async function main() {
  const topic = process.argv[2];
  if (!topic) {
    console.error('Usage: node scripts/generate-post.js "Your topic here"');
    process.exit(1);
  }

  console.log(`Starting Strapi...`);
  const appContext = await Strapi().load();
  const app = await appContext.start();

  try {
    console.log(`Generating post: ${topic}...`);
    const { generateBlogPost } = require('../dist/services/ai-blog-generator');
    const post = await generateBlogPost(app, { topic });
    
    console.log(`\n✅ Created draft post!`);
    console.log(`   ID: ${post.id}`);
    console.log(`   Title: ${post.title}`);
    console.log(`   Slug: ${post.slug}`);
    console.log(`   View: http://localhost:1337/admin/content-manager/collection-types/api::post.post/${post.id}`);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await app.destroy();
  }
}

main();

