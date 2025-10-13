import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::bookable-service.bookable-service', ({ strapi }) => ({
  async listForListing(ctx) {
    const idParam = ctx.params.id;
    let listingNumericId = Number(idParam);
    if (Number.isNaN(listingNumericId)) {
      // Treat param as slug and resolve to numeric id
      const match = await strapi.entityService.findMany('api::listing.listing', {
        filters: { slug: idParam },
        limit: 1,
      });
      if (Array.isArray(match) && match[0]) listingNumericId = (match[0] as any).id;
    }
    const services = await strapi.entityService.findMany('api::bookable-service.bookable-service', {
      filters: { listing: { id: { $eq: listingNumericId } } },
      populate: { },
      limit: 1000,
    });

    // compute min/max from employee-service
    const serviceIds = services.map((s: any) => s.id);
    const employeeServices = await strapi.entityService.findMany('api::employee-service.employee-service', {
      filters: { service: { id: { $in: serviceIds } } },
      populate: { service: true },
      limit: 10000,
    });

    const byService: Record<string, { min: number; max: number }> = {};
    for (const es of employeeServices as any[]) {
      const price = Number(es.price);
      const sid = es.service?.id;
      if (!sid || isNaN(price)) continue;
      const cur = byService[sid] || { min: price, max: price };
      byService[sid] = { min: Math.min(cur.min, price), max: Math.max(cur.max, price) };
    }

    const result = services.map((s: any) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      defaultPrice: s.defaultPrice,
      defaultDurationMin: s.defaultDurationMin,
      priceRange: byService[s.id] || null,
    }));

    ctx.body = { data: result };
  },
}));


