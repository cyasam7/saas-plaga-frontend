import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { EStatusOrder } from 'src/app/requests/orders/types';
import { orderKeys } from 'src/app/requests/orders/keys';

/** Espejo de `QueryFumigatorsDayScheduleDTO` (api/.../orders/infrastructure/OrderDTO.ts). */
export interface IFumigatorsDaySchedulePayload {
  /** Día elegido, `YYYY-MM-DD`; el API devuelve también el día anterior. */
  date: string;
}

/** Espejo de `GetFumigatorsDayScheduleResponse` (api/.../orders/application/GetFumigatorsDaySchedule.ts). */
export interface IFumigatorsDayScheduleResponse {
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
  }[];
}

/** `GET /order/fumigators-day-schedule`: órdenes no canceladas del día elegido y del anterior, ordenadas por fecha. */
export const useQueryFumigatorsDaySchedule = (payload: IFumigatorsDaySchedulePayload, enabled?: boolean) => {
  return useQuery<IFumigatorsDayScheduleResponse>({
    queryKey: orderKeys.fumigatorsDaySchedule(payload),
    queryFn: () =>
      AxiosFetcher<IFumigatorsDayScheduleResponse>({
        url: '/order/fumigators-day-schedule',
        method: 'GET',
        params: payload
      }),
    enabled
  });
};
