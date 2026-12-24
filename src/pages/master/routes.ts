import allocationRoutes from './allocations/routes';
import chartOfAccountRoutes from './chart-of-accounts/routes';
import customerRoutes from './customers/routes';
import supplierRoutes from './suppliers/routes';
// make:module imports

export default {
  path: 'master',
  children: [
    {
      path: '',
      component: () => import('./index.vue'),
      meta: { requiresAuth: true },
    },
    supplierRoutes,
    customerRoutes,
    chartOfAccountRoutes,
    allocationRoutes,
    // make:module routes
  ],
};