import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IAssignOrderPayload {
  orderId: string;
  /** Cuerpo: `UpdateAssignedOrderDTO` (api/.../orders/infrastructure/OrderDTO.ts). */
  userId: string;
}

export type IAssignOrderResponse = void;

export const useMutationAssignOrder = () => {
  return useMutation<IAssignOrderResponse, unknown, IAssignOrderPayload>({
    mutationFn: async (payload: IAssignOrderPayload): Promise<IAssignOrderResponse> => {
      await AxiosFetcher<void>({
        url: `/order/assign-user/${payload.orderId}`,
        method: 'PATCH',
        data: { userId: payload.userId }
      });
    }
  });
};
