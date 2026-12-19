import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { EOrdersDayFilter, EStatusOrder } from 'src/app/requests/orders/types';
import { orderKeys } from 'src/app/requests/orders/keys';

/** Espejo de `QueryDatagridOrdersDTO` (api/.../orders/infrastructure/OrderDTO.ts). */
export interface IOrdersDatagridPayload {
  dayFilter?: EOrdersDayFilter;
  fumigatorId?: string;
  /** Folio, cliente (nombre, teléfono, dirección) o nombre del fumigador. */
  search?: string;
  status?: EStatusOrder;
  clientId?: string;
  /** El API lo ignora para un coordinador (solo ve su sucursal). */
  companyBranchId?: string;
}

/** Espejo de `GetDatagridOrdersResponse` (api/.../orders/application/GetDatagridOrders.ts). */
export interface IOrdersDatagridResponse {
  orders: {
    id: string;
    /** ISO. */
    date: string;
    folio: string;
    client: {
      name: string;
      phone: string;
      /** `81 2345 6789`: listo para mostrar. */
      phoneFormatted: string;
      address: string;
    };
    status: EStatusOrder;
    price: number;
    /** Es seguimiento de otra orden. */
    isFollowUp: boolean;
    /** Ya tiene seguimiento: no se puede crear otro. */
    hasNextOrder: boolean;
    assignedId?: string;
    assignedName?: string;
    /** Sucursal de la empresa que atiende la orden. */
    companyBranchName: string;
    timezone: string;
  }[];
  /** Suma de `price` de las órdenes listadas (respeta todos los filtros). */
  totalPrice: number;
}

/** `GET /order/datagrid`: órdenes operativas (creadas, asignadas, no visitadas). El resumen es `useQueryOrdersDatagridStats`. */
export const useQueryOrdersDatagrid = (payload: IOrdersDatagridPayload, enabled?: boolean) => {
  return useQuery<IOrdersDatagridResponse>({
    queryKey: orderKeys.datagrid(payload),
    queryFn: () => AxiosFetcher<IOrdersDatagridResponse>({ url: '/order/datagrid', method: 'GET', params: payload }),
    // Al cambiar un filtro se sigue mostrando la lista anterior hasta que llega la nueva.
    keepPreviousData: true,
    enabled
  });
};
