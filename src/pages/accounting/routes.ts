import generalLedgerRoutes from './general-ledger/routes.ts';
import journalRoutes from './journals/routes';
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
    journalRoutes,
    // make:module routes
  ],
};