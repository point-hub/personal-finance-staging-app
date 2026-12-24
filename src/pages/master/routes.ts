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
    // make:module routes
  ],
};