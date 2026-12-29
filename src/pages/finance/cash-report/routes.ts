export default {
  path: 'cash-report',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['finance:cash-report:module'] },
    },
  ],
};
