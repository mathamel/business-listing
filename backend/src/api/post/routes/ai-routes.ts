export default {
  routes: [
    {
      method: 'POST',
      path: '/posts/ai-generate',
      handler: 'ai-generate.aiGenerate',
      config: {
        policies: [],
        auth: false,
      },
    },
    {
      method: 'POST',
      path: '/posts/:id/ai-revise',
      handler: 'ai-generate.aiRevise',
      config: {
        policies: [],
        auth: false,
      },
    },
  ],
};

