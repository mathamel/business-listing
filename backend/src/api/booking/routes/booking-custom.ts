export default {
  routes: [
    {
      method: 'POST',
      path: '/bookings',
      handler: 'booking.createBooking',
      config: { auth: false },
    },
  ],
};


