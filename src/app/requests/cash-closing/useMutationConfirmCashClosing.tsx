import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

/** `ConfirmCashClosingDTO` más el id del corte en la ruta. */
export interface IConfirmCashClosingPayload {
  cashClosingId: string;
  receivedCashAmount: number;
  officeNotes?: string;
}

export type IConfirmCashClosingResponse = void;

/** `POST /office/cash-closing/:id/confirm`: la oficina registra el efectivo recibido. */
export const useMutationConfirmCashClosing = () => {
  return useMutation<IConfirmCashClosingResponse, unknown, IConfirmCashClosingPayload>({
    mutationFn: async ({ cashClosingId, ...body }: IConfirmCashClosingPayload): Promise<IConfirmCashClosingResponse> => {
      await AxiosFetcher<void>({
        url: `/office/cash-closing/${cashClosingId}/confirm`,
        method: 'POST',
        data: body
      });
    }
  });
};
