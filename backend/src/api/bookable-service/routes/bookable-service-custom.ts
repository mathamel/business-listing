export default {
  routes: [
    {
      method: 'GET',
      path: '/listings/:id/bookable-services',
      handler: 'bookable-service.listForListing',
      config: {
        auth: false,
      },
    },
  ],
};


