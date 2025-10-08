export default {
    routes: [
      {
        method: "POST",
        path: "/submit-listing",
        handler: "submit.create",
        config: { auth: false }
      }
    ]
  };