import { factories } from '@strapi/strapi';
import { generateBlogPost, revisePost } from '../../../services/ai-blog-generator';

export default factories.createCoreController('api::post.post', ({ strapi }) => ({
  async aiGenerate(ctx) {
    try {
      const { topic } = ctx.request.body as any;
      const post = await generateBlogPost(strapi, { topic });
      ctx.body = { data: post };
    } catch (error: any) {
      ctx.throw(500, error.message);
    }
  },

  async aiRevise(ctx) {
    try {
      const { id } = ctx.params;
      const { instructions } = ctx.request.body as any;
      const post = await revisePost(strapi, id, instructions || 'Improve clarity and SEO');
      ctx.body = { data: post };
    } catch (error: any) {
      ctx.throw(500, error.message);
    }
  },
}));

