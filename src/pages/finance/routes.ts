import allocationReportRoutes from './allocation-report/routes.ts';
import bankPaymentRoutes from './bank-payments/routes';
import bankReportRoutes from './bank-report/routes.ts';
import cashPaymentRoutes from './cash-payments/routes';
import cashReportRoutes from './cash-report/routes.ts';
// make:module imports

export default {
  path: 'finance',
  children: [
    {
      path: '',
      component: () => import('./index.vue'),
      meta: { requiresAuth: true },
    },
    cashPaymentRoutes,
    bankPaymentRoutes,
    bankReportRoutes,
    cashReportRoutes,
    allocationReportRoutes,
    // make:module routes
  ],
};