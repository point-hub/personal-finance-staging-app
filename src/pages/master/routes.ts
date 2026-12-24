import allocationRoutes from './allocations/routes';
import chartOfAccountRoutes from './chart-of-accounts/routes';
import customerGroupRoutes from './customer-groups/routes';
import customerRoutes from './customers/routes';
import supplierGroupRoutes from './supplier-groups/routes';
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
    supplierGroupRoutes,
    supplierRoutes,
    customerGroupRoutes,
    customerRoutes,
    chartOfAccountRoutes,
    allocationRoutes,
    // make:module routes
  ],
};