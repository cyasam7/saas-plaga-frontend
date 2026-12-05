import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ECashClosingStatus, ETravelExpenseCategory } from 'src/app/requests/cash-closing/types';
import { cashClosingKeys } from 'src/app/requests/cash-closing/keys';
import { EPaymentMethod } from 'src/app/requests/orders/types';

export interface IGetCashClosingDetailPayload {
  cashClosingId: string;
}

/** Espejo de `IGetCashClosingDetailResponse` (api/.../cash-closing/application/GetCashClosingDetail.ts). */
export interface IGetCashClosingDetailResponse {
  id: string;
  status: ECashClosingStatus;
  /** ISO. */
  submittedAt: string;
  fumigatorName: string;
  companyBranchName: string;
  collectedCashAmount: number;
  /** Gastos de viaje. */
  expensesAmount: number;
  /** Lo que debía entregar: efectivo cobrado menos gastos. */
  expectedCashAmount: number;
  declaredCashAmount: number;
  /** Declarado menos esperado; negativo = faltante. */
  declaredDifferenceAmount: number;
  notes: string | null;
  /** `null` mientras está por confirmar. */
  confirmation: {
    receivedCashAmount: number;
    /** Recibido menos esperado; negativo = faltante. */
    receivedDifferenceAmount: number;
    officeNotes: string | null;
    /** ISO. */
    confirmedAt: string;
    confirmedByName: string | null;
  } | null;
  totals: {
    cash: number;
    transfer: number;
    card: number;
    notCollectedCount: number;
    /** Suma del precio de las órdenes cobradas. */
    collectedOrdersPrice: number;
    /** Suma de lo cobrado en esas órdenes, por cualquier método. */
    collectedOrdersAmount: number;
    travelExpenses: number;
  };
  collectedOrders: {
    id: string;
    folio: string;
    /** ISO. */
    finishedAt: string | null;
    clientName: string;
    clientAddress: string;
    serviceLabels: string[];
    price: number;
    paymentMethod: EPaymentMethod;
    amountCollected: number;
    /** Cobrado menos precio (negativo = se cobró de menos); `0` si no se cobró. */
    differenceAgainstPriceAmount: number;
  }[];
  cancelledOrders: {
    id: string;
    folio: string;
    /** ISO. */
    cancelledAt: string | null;
    clientName: string;
    clientAddress: string;
    serviceLabels: string[];
    price: number;
    cancelReasonLabel: string;
  }[];
  travelExpenses: {
    id: string;
    category: ETravelExpenseCategory;
    amount: number;
    note: string | null;
    /** Foto del ticket; `null` si no se adjuntó. */
    receiptUrl: string | null;
    /** ISO. */
    spentAt: string;
  }[];
}

/** `GET /office/cash-closing/:id`: el corte con cada una de sus órdenes. */
export const useQueryGetCashClosingDetail = (payload: IGetCashClosingDetailPayload, enabled?: boolean) => {
  return useQuery<IGetCashClosingDetailResponse>({
    queryKey: cashClosingKeys.detail(payload.cashClosingId),
    queryFn: () =>
      AxiosFetcher<IGetCashClosingDetailResponse>({
        url: `/office/cash-closing/${payload.cashClosingId}`,
        method: 'GET'
      }),
    enabled
  });
};
