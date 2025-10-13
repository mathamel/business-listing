export default {
  routes: [
    {
      method: 'GET',
      path: '/employees/by-service',
      handler: 'employee.listByService',
      config: { auth: false },
    },
  ],
};


