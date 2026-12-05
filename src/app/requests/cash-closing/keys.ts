import { ICashClosingsDatagridPayload } from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';
import { IPendingCashByFumigatorPayload } from 'src/app/requests/cash-closing/useQueryPendingCashByFumigator';

/** Query keys de los cortes de caja. Todas cuelgan de `cashClosingKeys.all`. */
export const cashClosingKeys = {
  all: ['cash-closing'] as const,
  datagrid: (payload: ICashClosingsDatagridPayload) => [...cashClosingKeys.all, 'datagrid', payload] as const,
  pendingByFumigator: (payload: IPendingCashByFumigatorPayload) =>
    [...cashClosingKeys.all, 'pending-by-fumigator', payload] as const,
  detail: (cashClosingId: string) => [...cashClosingKeys.all, 'detail', cashClosingId] as const
};
