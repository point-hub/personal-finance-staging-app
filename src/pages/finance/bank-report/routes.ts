export default {
  path: 'bank-report',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['finance:bank-report:module'] },
    },
  ],
};
