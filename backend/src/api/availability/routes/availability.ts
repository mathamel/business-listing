export default {
  routes: [
    {
      method: 'GET',
      path: '/availability/slots',
      handler: 'availability.slots',
      config: { auth: false },
    },
  ],
};


