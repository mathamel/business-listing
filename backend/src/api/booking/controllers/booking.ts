import { factories } from '@strapi/strapi';

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && aEnd > bStart;
}

export default factories.createCoreController('api::booking.booking', ({ strapi }) => ({
  async createBooking(ctx) {
    const body = ctx.request.body || {};
    let { listing, employee, service, customerName, customerEmail, customerPhone, start, end } = body;
    if (!listing || !employee || !service || !start || !end) return ctx.badRequest('Missing fields');

    // normalize listing: accept id or slug
    let listingId = Number(listing);
    if (Number.isNaN(listingId)) {
      const match = await strapi.entityService.findMany('api::listing.listing', { filters: { slug: String(listing) }, limit: 1 });
      if (!Array.isArray(match) || !match[0]) return ctx.badRequest('Listing not found');
      listingId = (match[0] as any).id;
    }
    const employeeId = Number(employee);
    const serviceId = Number(service);

    const s = new Date(start); const e = new Date(end);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || e <= s) return ctx.badRequest('Invalid times');

    // ensure employee offers the service
    const esc = await strapi.entityService.findMany('api::employee-service.employee-service', {
      filters: { employee: { id: { $eq: employeeId } }, service: { id: { $eq: serviceId } } }, limit: 1,
    });
    if (!Array.isArray(esc) || esc.length === 0) return ctx.badRequest('Employee does not offer service');

    // check overlap
    const existing = await strapi.entityService.findMany('api::booking.booking', {
      filters: { employee: { id: { $eq: employeeId } } }, limit: 10000,
    });
    const hasOverlap = (existing as any[]).some((b) => overlaps(s, e, new Date(b.start), new Date(b.end)));
    if (hasOverlap) return ctx.conflict('Slot already booked');

    const created = await strapi.entityService.create('api::booking.booking', {
      data: {
        listing: listingId,
        employee: employeeId,
        service: serviceId,
        customerName,
        customerEmail,
        customerPhone,
        start: s.toISOString(),
        end: e.toISOString(),
        status: 'pending',
      },
    });
    ctx.body = { data: created };
  },
}));


