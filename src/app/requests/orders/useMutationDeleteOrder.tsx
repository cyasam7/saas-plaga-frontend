import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteOrderPayload {
  orderId: string;
}

export type IDeleteOrderResponse = void;

export const useMutationDeleteOrder = () => {
  return useMutation<IDeleteOrderResponse, unknown, IDeleteOrderPayload>({
    mutationFn: async (payload: IDeleteOrderPayload): Promise<IDeleteOrderResponse> => {
      await AxiosFetcher<void>({ url: `/order/${payload.orderId}`, method: 'DELETE' });
    }
  });
};
