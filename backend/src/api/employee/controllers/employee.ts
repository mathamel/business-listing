import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::employee.employee', ({ strapi }) => ({
  async listByService(ctx) {
    const listingId = String(ctx.query.listingId || "");
    const serviceId = ctx.query.serviceId;
    if (!listingId || !serviceId) {
      ctx.badRequest('listingId and serviceId are required');
      return;
    }
    // Resolve listing filter (id or slug)
    const lidNum = Number(listingId);
    const listingFilter = Number.isNaN(lidNum)
      ? { slug: listingId }
      : { id: { $eq: lidNum } };

    // find employee-services
    const employeeServices = await strapi.entityService.findMany('api::employee-service.employee-service', {
      filters: {
        service: Number(serviceId) || serviceId,
        employee: { listing: listingFilter },
      },
      populate: { employee: true },
      limit: 10000,
    });

    const result = (employeeServices as any[]).map((es) => ({
      id: es.employee?.id,
      name: es.employee?.name,
      price: es.price,
      durationMin: es.durationMin,
    })).filter((e) => e.id);

    ctx.body = { data: result };
  },
}));


