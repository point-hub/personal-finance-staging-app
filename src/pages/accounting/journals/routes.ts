export default {
  path: 'journals',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['accounting:journals:module'] },
    },
  ],
};
