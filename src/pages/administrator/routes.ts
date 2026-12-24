import auditLogRoutes from './audit-logs/routes';
import roleRoutes from './roles/routes';
import userRoutes from './users/routes';

export default {
  path: 'administrator',
  children: [
    {
      path: '',
      component: () => import('./index.vue'),
      meta: { requiresAuth: true },
    },
    roleRoutes,
    userRoutes,
    auditLogRoutes,
  ],
};
