import slugify from "@sindresorhus/slugify";

export default {
    async create(ctx) {
      const token = (ctx.request.header.authorization || "").replace(/^Bearer\s+/i, "");
      const expected = process.env.STRAPI_SUBMIT_TOKEN || "";
      if (!expected || token !== expected) {
        ctx.unauthorized("Invalid token");
        return;
      }
      const { title, summary, website, email } = ctx.request.body || {};
      if (!title) return ctx.badRequest("Title is required");
  
      const slug = slugify(String(title));
      const result = await strapi.entityService.create("api::listing.listing", {
        data: { title, slug, summary, website, email, status: "pending", publishedAt: null }
      });
      ctx.body = { data: result };
    },
  };