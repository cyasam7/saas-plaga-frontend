import { ISalesDashboardPayload } from 'src/app/requests/dashboards/useQuerySalesDashboard';

/** Query keys de los tableros de métricas. Todas cuelgan de `dashboardKeys.all`. */
export const dashboardKeys = {
  all: ['dashboards'] as const,
  sales: (payload: ISalesDashboardPayload) => [...dashboardKeys.all, 'sales', payload] as const
};
