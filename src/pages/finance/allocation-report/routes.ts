export default {
  path: 'allocation-report',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['finance:allocation-report:module'] },
    },
  ],
};
