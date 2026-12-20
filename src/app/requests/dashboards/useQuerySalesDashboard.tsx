import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { dashboardKeys } from 'src/app/requests/dashboards/keys';
import { ECancelReason, EPaymentMethod } from 'src/app/requests/orders/types';
import { EClientType } from 'src/app/requests/clients/types';

export interface ISalesDashboardPayload {
  /** ISO. */
  dateFrom: string;
  /** ISO, inclusivo. */
  dateTo: string;
  /** El API lo ignora para un coordinador (solo ve su sucursal). */
  companyBranchId?: string;
}

interface ISalesTimeline {
  granularity: 'hour' | 'day' | 'month';
  buckets: { startDate: string; registered: number; paid: number }[];
}

/** Espejo de `IGetSalesDashboardResponse` (api/.../dashboard/application/GetSalesDashboard.ts). */
export interface ISalesDashboardResponse {
  period: { dateFrom: string; dateTo: string };
  registeredAmount: number;
  paidAmount: number;
  pendingPaymentAmount: number;
  registeredOrdersCount: number;
  paidOrdersCount: number;
  pendingPaymentOrdersCount: number;
  amountTimeline: ISalesTimeline;
  ordersTimeline: ISalesTimeline;
  paymentMethods: { method: EPaymentMethod; amount: number; percent: number }[];
  clientTypes: {
    types: { clientType: EClientType | null; ordersCount: number; amount: number; percent: number }[];
    newClientsCount: number;
    followUpPercent: number | null;
  };
  cancellations: {
    lostAmount: number;
    percentOfPeriodOrders: number;
    ordersCount: number;
    reasons: { reason: ECancelReason | null; count: number; percent: number }[];
  };
  missedOrders: {
    amount: number;
    percentOfRegistered: number;
    ordersCount: number;
    latestOrders: {
      id: string;
      folioNumber: string;
      clientName: string;
      date: string;
      fumigatorName: string | null;
      price: number;
    }[];
  };
  topClients: {
    clientId: string | null;
    clientName: string;
    clientType: EClientType | null;
    registeredOrdersCount: number;
    registeredAmount: number;
    paidAmount: number;
  }[];
}

/** `GET /dashboard/sales`: órdenes registradas y pagadas del periodo. */
export const useQuerySalesDashboard = (payload: ISalesDashboardPayload, enabled?: boolean) => {
  return useQuery<ISalesDashboardResponse>({
    queryKey: dashboardKeys.sales(payload),
    queryFn: () =>
      AxiosFetcher<ISalesDashboardResponse>({
        url: '/dashboard/sales',
        method: 'GET',
        params: payload
      }),
    enabled,
    keepPreviousData: true
  });
};
