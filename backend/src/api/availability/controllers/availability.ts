import { factories } from '@strapi/strapi';

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && aEnd > bStart;
}

export default factories.createCoreController('api::employee.employee', ({ strapi }) => ({
  async slots(ctx) {
    const employeeId = Number(ctx.query.employeeId);
    const from = new Date(String(ctx.query.from));
    const to = new Date(String(ctx.query.to));
    const durationMin = Number(ctx.query.durationMin || 30);
    if (!employeeId || isNaN(from.getTime()) || isNaN(to.getTime())) {
      ctx.badRequest('employeeId, from, to required');
      return;
    }

    const employee = await strapi.entityService.findOne('api::employee.employee', employeeId, {
      populate: { weeklyHours: true, timeOff: true },
    });
    const bookings = await strapi.entityService.findMany('api::booking.booking', {
      filters: {
        employee: { id: { $eq: employeeId } },
        start: { $gte: from.toISOString() },
        end: { $lte: to.toISOString() },
      },
      limit: 10000,
    });

    const slots: { start: string; end: string }[] = [];
    const dayMap = new Map<string, { open: string; close: string; closed: boolean }[]>();
    for (const wh of (employee as any)?.weeklyHours || []) {
      const day = String(wh.day || '').toLowerCase();
      dayMap.set(day, [{ open: wh.openTime, close: wh.closeTime, closed: Boolean(wh.isClosed) }]);
    }

    for (let d = new Date(from); d <= to; d = new Date(d.getTime() + 24 * 60 * 60 * 1000)) {
      const dayKey = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][d.getUTCDay()];
      const def = dayMap.get(dayKey);
      if (!def || def[0].closed) continue;
      const [h, m] = (def[0].open || '09:00').split(':').map(Number);
      const [ch, cm] = (def[0].close || '17:00').split(':').map(Number);
      let cur = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m));
      const endDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), ch, cm));
      while (cur < endDay) {
        const next = new Date(cur.getTime() + durationMin * 60000);
        if (next > endDay) break;
        const hasTimeOff = ((employee as any)?.timeOff || []).some((t: any) => overlaps(cur, next, new Date(t.start), new Date(t.end)));
        const hasBooking = (bookings as any[]).some((b) => overlaps(cur, next, new Date(b.start), new Date(b.end)));
        if (!hasTimeOff && !hasBooking) slots.push({ start: cur.toISOString(), end: next.toISOString() });
        cur = next;
      }
    }

    ctx.body = { data: slots };
  },
}));


