import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ECashClosingStatus, ETravelExpenseCategory } from 'src/app/requests/cash-closing/types';
import { cashClosingKeys } from 'src/app/requests/cash-closing/keys';
import { EPaymentMethod } from 'src/app/requests/orders/types';

export interface IGetCashClosingDetailPayload {
  cashClosingId: string;
}

export interface IGetCashClosingDetailResponse {
  id: string;
  status: ECashClosingStatus;
  /** ISO. */
  submittedAt: string;
  fumigatorName: string;
  companyBranchName: string;
  collectedCashAmount: number;
  expensesAmount: number;
  expectedCashAmount: number;
  declaredCashAmount: number;
  declaredDifferenceAmount: number;
  notes: string | null;
  confirmation: {
    receivedCashAmount: number;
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
    nonCash: number;
    notCollectedCount: number;
    collectedOrdersPrice: number;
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
    receiptUrl: string | null;
    /** ISO. */
    spentAt: string;
  }[];
}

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
