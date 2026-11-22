import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

/** Espejo de `CreateFollowUpDTO` (api/.../orders/infrastructure/OrderDTO.ts). */
export interface ICreateFollowUpOrderPayload {
  /** Orden original. */
  id: string;
  notes: string;
  /** ISO. */
  date: string;
}

export type ICreateFollowUpOrderResponse = void;

export const useMutationCreateFollowUpOrder = () => {
  return useMutation<ICreateFollowUpOrderResponse, unknown, ICreateFollowUpOrderPayload>({
    mutationFn: async (payload: ICreateFollowUpOrderPayload): Promise<ICreateFollowUpOrderResponse> => {
      await AxiosFetcher<void>({ url: '/order/followUp', method: 'POST', data: payload });
    }
  });
};
