// Dynamic import for ESM module
async function slugify(text: string): Promise<string> {
  const { default: slugifyFn } = await import('@sindresorhus/slugify');
  return slugifyFn(text);
}

async function ensureCategory(name: string) {
  const slug = await slugify(name);
  const existing = await strapi.entityService.findMany("api::category.category", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::category.category", {
    data: { name, slug },
  });
}

async function ensureTag(name: string) {
  const slug = await slugify(name);
  const existing = await strapi.entityService.findMany("api::tag.tag", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::tag.tag", {
    data: { name, slug },
  });
}

async function ensureBusinessType(name: string) {
  const slug = await slugify(name);
  const existing = await strapi.entityService.findMany("api::business-type.business-type", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::business-type.business-type", { data: { name, slug } });
}

async function ensureService(name: string) {
  const slug = await slugify(name);
  const existing = await strapi.entityService.findMany("api::service.service", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::service.service", { data: { name, slug } });
}

type ID = string | number;

async function ensureListing(
  title: string,
  opts: { summary?: string; categoryId?: ID; tagIds?: ID[]; featured?: boolean; imageUrl?: string }
) {
  const slug = await slugify(title);
  const existing = await strapi.entityService.findMany("api::listing.listing", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::listing.listing", {
    data: {
      title,
      slug,
      summary: opts.summary || "",
      imageUrl: opts.imageUrl,
      moderationStatus: "approved",
      featured: Boolean(opts.featured),
      // Strapi v5 accepts IDs directly for relations in entityService.create
      category: opts.categoryId !== undefined ? (opts.categoryId as any) : undefined,
      tags:
        Array.isArray(opts.tagIds) && opts.tagIds.length > 0
          ? (opts.tagIds as any)
          : undefined,
      publishedAt: new Date().toISOString(),
    },
  });
}

async function ensurePost(title: string, excerpt?: string) {
  const slug = await slugify(title);
  const existing = await strapi.entityService.findMany("api::post.post", {
    filters: { slug },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::post.post", {
    data: {
      title,
      slug,
      excerpt: excerpt || "",
      content: `Welcome to ${title}`,
      publishedAt: new Date().toISOString(),
    },
  });
}

async function ensureFaq(order: number, question: string, answer: string) {
  const existing = await strapi.entityService.findMany("api::faq.faq", {
    filters: { question },
    limit: 1,
  });
  if (Array.isArray(existing) && existing.length > 0) return existing[0];
  return strapi.entityService.create("api::faq.faq", {
    data: { order, question, answer },
  });
}

export default async function seed() {
  // categories
  const catHair = await ensureCategory("Hair");
  const catNails = await ensureCategory("Nails");
  const catSkincare = await ensureCategory("Skincare");

  // tags
  const tagVegan = await ensureTag("Vegan");
  const tagLuxury = await ensureTag("Luxury");
  const tagBudget = await ensureTag("Budget");

  // taxonomies business types & services
  const btBeauty = await ensureBusinessType("Beauty Salons");
  const btHair = await ensureBusinessType("Hair Dressers");
  const btMedical = await ensureBusinessType("Medical Aesthetics");

  const svcBotox = await ensureService("Botox");
  const svcFillers = await ensureService("Dermal Fillers");
  const svcLaser = await ensureService("Laser Hair Removal");

  // listings
  const glow = await ensureListing("Glow Studio", {
    summary: "Premium skincare clinic with facials and peels.",
    imageUrl: "https://images.unsplash.com/photo-1595872018818-97555653a011?w=1200&auto=format&fit=crop&q=60",
    categoryId: catSkincare.id,
    tagIds: [tagLuxury.id],
    featured: true,
  });
  const urban = await ensureListing("Urban Cuts", {
    summary: "Trendy hair salon for all styles.",
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&auto=format&fit=crop&q=60",
    categoryId: catHair.id,
    tagIds: [tagBudget.id],
    featured: true,
  });
  const polish = await ensureListing("Polish Bar", {
    summary: "Nail art and gel manicures.",
    imageUrl: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1200&auto=format&fit=crop&q=60",
    categoryId: catNails.id,
    tagIds: [tagVegan.id],
    featured: false,
  });

  // Connect business types and services
  await strapi.entityService.update("api::listing.listing", glow.id, {
    data: { businessType: (btMedical.id as any), services: ([svcBotox.id, svcFillers.id] as any) },
  });
  await strapi.entityService.update("api::listing.listing", urban.id, {
    data: { businessType: (btHair.id as any), services: ([svcLaser.id] as any) },
  });
  await strapi.entityService.update("api::listing.listing", polish.id, {
    data: { businessType: (btBeauty.id as any), services: ([svcLaser.id] as any) },
  });

  // posts
  await ensurePost("Welcome to BeautyHub", "Discover top beauty services near you.");
  await ensurePost("Tips for Healthy Skin", "Daily routines and best practices.");

  // faqs
  await ensureFaq(1, "How do I submit a listing?", "Use the Submit page on the site.");
  await ensureFaq(2, "How are listings approved?", "We review for quality and accuracy.");
}


