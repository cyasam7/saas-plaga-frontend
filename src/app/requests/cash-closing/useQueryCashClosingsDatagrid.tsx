import { useInfiniteQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';
import { cashClosingKeys } from 'src/app/requests/cash-closing/keys';

/** Espejo de `QueryCashClosingsDatagridDTO` sin la página (la maneja la paginación infinita). */
export interface ICashClosingsDatagridPayload {
  take: number;
  /** ISO: enviados desde. */
  dateFrom?: string;
  /** ISO: enviados hasta (inclusivo). */
  dateTo?: string;
  /** Usuario del fumigador. */
  fumigatorId?: string;
  /** El API lo ignora para un coordinador (solo ve su sucursal). */
  companyBranchId?: string;
  status?: ECashClosingStatus;
}

/** Espejo de `Paginated<ICashClosingDatagridRowResponse>` (api/.../cash-closing/application/GetCashClosingsDatagrid.ts). */
export interface ICashClosingsDatagridResponse {
  data: {
    id: string;
    /** ISO. */
    submittedAt: string;
    status: ECashClosingStatus;
    fumigatorName: string;
    companyBranchName: string;
    collectedOrdersCount: number;
    cancelledOrdersCount: number;
    collectedCashAmount: number;
    /** Gastos de viaje: el efectivo a entregar es `collectedCashAmount - expensesAmount`. */
    expensesAmount: number;
    declaredCashAmount: number;
    /** `null` hasta que la oficina confirma. */
    receivedCashAmount: number | null;
    /** Transferencia + tarjeta. */
    nonCashAmount: number;
  }[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

/** `GET /office/cash-closing`: cortes de caja paginados (scroll infinito). */
export const useQueryCashClosingsDatagrid = (payload: ICashClosingsDatagridPayload, enabled?: boolean) => {
  return useInfiniteQuery<ICashClosingsDatagridResponse>({
    queryKey: cashClosingKeys.datagrid(payload),
    queryFn: ({ pageParam = 1 }) =>
      AxiosFetcher<ICashClosingsDatagridResponse>({
        url: '/office/cash-closing',
        method: 'GET',
        params: { ...payload, page: pageParam }
      }),
    getNextPageParam: (lastPage) => (lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined),
    enabled
  });
};
