import generalLedgerRoutes from './general-ledger/routes.ts';
// make:module imports

export default {
  path: 'accounting',
  children: [
    {
      path: '',
      component: () => import('./index.vue'),
      meta: { requiresAuth: true },
    },
    generalLedgerRoutes,
    // make:module routes
  ],
};