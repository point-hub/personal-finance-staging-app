import supplierGroupRoutes from './supplier-groups/routes';
import supplierRoutes from './suppliers/routes';
import customerGroupRoutes from './customer-groups/routes';
import customerRoutes from './customers/routes';
import chartOfAccountRoutes from './chart-of-accounts/routes';
import allocationRoutes from './allocations/routes';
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