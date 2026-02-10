// Dynamic import for ESM module
async function slugify(text: string): Promise<string> {
  const { default: slugifyFn } = await import('@sindresorhus/slugify');
  return slugifyFn(text);
}

export default {
    async create(ctx) {
      // Optional token protection: only enforce if STRAPI_SUBMIT_TOKEN is set
      const expected = process.env.STRAPI_SUBMIT_TOKEN || "";
      if (expected) {
        const token = (ctx.request.header.authorization || "").replace(/^Bearer\s+/i, "");
        if (token !== expected) return ctx.unauthorized("Invalid token");
      }

      const {
        title,
        summary,
        website,
        email,
        phone,
        enableBooking,
        businessTypeId,
        "serviceIds[]": serviceIdsArrayLike,
        serviceIds: serviceIdsAlt,
        services: servicesAlt,
        "services[]": servicesAltArray,
        addressLine1,
        addressLine2,
        city,
        district,
        state,
        postalCode,
        country,
      } = ctx.request.body || {};
      if (!title) return ctx.badRequest("Title is required");
  
      const slug = await slugify(String(title));
      const files = (ctx.request as any).files || {};
      let featuredImageId: number | undefined;
      if (files && files.featuredImage) {
        try {
          const uploaded = await strapi
            .plugin("upload")
            .service("upload")
            .upload({
              data: {},
              files: files.featuredImage,
            });
          if (Array.isArray(uploaded) && uploaded.length > 0) {
            featuredImageId = uploaded[0].id as number;
          }
        } catch (err) {
          strapi.log.error("Upload failed for featuredImage", err);
          return ctx.badRequest("Failed to upload featured image");
        }
      }

      // Normalize services from form-data. Accept serviceIds[], serviceIds, services[], services
      const rawServices: any =
        serviceIdsArrayLike ?? servicesAltArray ?? serviceIdsAlt ?? servicesAlt ?? undefined;

      let serviceIds: number[] = [];
      if (Array.isArray(rawServices)) {
        serviceIds = rawServices
          .map((v:any) => Number(v))
          .filter((n:number) => Number.isFinite(n));
      } else if (rawServices && typeof rawServices === "object") {
        serviceIds = Object.values(rawServices as Record<string, any>)
          .map((v:any) => Number(v))
          .filter((n:number) => Number.isFinite(n));
      } else if (typeof rawServices === "string") {
        serviceIds = rawServices
          .split(",")
          .map((s) => s.trim())
          .map((v:any) => Number(v))
          .filter((n:number) => Number.isFinite(n));
      }

      const businessTypeIdNum = businessTypeId ? Number(businessTypeId) : undefined;

      const result = await strapi.entityService.create("api::listing.listing", {
        data: {
          title,
          slug,
          summary: summary || "",
          website: website || null,
          email: email || null,
          phone: phone || null,
          enableBooking: Boolean(enableBooking),
          addressLine1: addressLine1 || null,
          addressLine2: addressLine2 || null,
          city: city || null,
          district: district || null,
          state: state || null,
          postalCode: postalCode || null,
          country: country || null,
          ...(businessTypeIdNum ? { businessType: businessTypeIdNum as any } : {}),
          ...(serviceIds.length ? { services: serviceIds as any } : {}),
          moderationStatus: "pending",
          publishedAt: null,
          ...(featuredImageId ? { featuredImage: featuredImageId as any } : {}),
        },
      });
      ctx.body = { data: result };
    },
  };