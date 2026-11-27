import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { EStatusOrder } from 'src/app/requests/orders/types';
import { orderKeys } from 'src/app/requests/orders/keys';

/** Espejo de `QueryOrdersCalendarDTO` (api/.../orders/infrastructure/OrderDTO.ts). */
export interface IOrdersCalendarPayload {
  /** Primer día de la semana, `YYYY-MM-DD`. */
  weekStart: string;
  fumigatorId?: string;
  /** El API lo ignora para un coordinador (solo ve su sucursal). */
  companyBranchId?: string;
  /** Solo aplican CREATED, ASSIGNED y PASSED; sin ninguno el API devuelve esos tres. */
  status?: EStatusOrder[];
}

/** Espejo de `GetOrdersCalendarResponse` (api/.../orders/application/GetOrdersCalendar.ts). */
export interface IOrdersCalendarResponse {
  orders: {
    id: string;
    /** ISO. */
    date: string;
    folio: string;
    clientName: string;
    clientAddress: string;
    status: EStatusOrder;
    assignedId?: string;
    assignedName?: string;
    /** Sucursal de la empresa que atiende la orden. */
    companyBranchName: string;
  }[];
}

/** `GET /order/calendar`: órdenes creadas, asignadas o pasadas de una semana, ordenadas por fecha. */
export const useQueryOrdersCalendar = (payload: IOrdersCalendarPayload, enabled?: boolean) => {
  return useQuery<IOrdersCalendarResponse>({
    queryKey: orderKeys.calendar(payload),
    queryFn: () => {
      const { status, ...query } = payload;

      return AxiosFetcher<IOrdersCalendarResponse>({
        url: '/order/calendar',
        method: 'GET',
        // El API recibe los estatus como lista separada por coma.
        params: { ...query, ...(status?.length ? { status: status.join(',') } : {}) }
      });
    },
    // Al cambiar de semana o fumigador se sigue mostrando la anterior hasta que llega la nueva.
    keepPreviousData: true,
    enabled
  });
};
