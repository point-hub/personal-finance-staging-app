export default {
  path: 'general-ledger',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['accounting:general-ledger:module'] },
    },
  ],
};
