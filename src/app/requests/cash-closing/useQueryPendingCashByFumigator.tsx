import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { cashClosingKeys } from 'src/app/requests/cash-closing/keys';

export interface IPendingCashByFumigatorPayload {
  /** El API lo ignora para un coordinador (solo ve su sucursal). */
  companyBranchId?: string;
}

/** Espejo de `IGetPendingCashByFumigatorResponse` (api/.../cash-closing/application/GetPendingCashByFumigator.ts). */
export type IPendingCashByFumigatorResponse = {
  fumigatorId: string;
  fumigatorName: string;
  companyBranchName: string;
  pendingOrdersCount: number;
  pendingExpensesAmount: number;
  /** Efectivo cobrado menos gastos; negativo = la oficina le debe al técnico. */
  pendingCashAmount: number;
  /** ISO. */
  lastFinishedAt: string | null;
}[];

/** `GET /office/cash-closing/pending-by-fumigator`: quién tiene órdenes cobradas sin entregar en un corte. */
export const useQueryPendingCashByFumigator = (payload: IPendingCashByFumigatorPayload, enabled?: boolean) => {
  return useQuery<IPendingCashByFumigatorResponse>({
    queryKey: cashClosingKeys.pendingByFumigator(payload),
    queryFn: () =>
      AxiosFetcher<IPendingCashByFumigatorResponse>({
        url: '/office/cash-closing/pending-by-fumigator',
        method: 'GET',
        params: payload
      }),
    enabled
  });
};
