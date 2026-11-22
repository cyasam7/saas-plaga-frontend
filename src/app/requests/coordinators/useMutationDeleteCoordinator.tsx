import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteCoordinatorPayload {
  coordinatorId: string;
}

export type IDeleteCoordinatorResponse = void;

export const useMutationDeleteCoordinator = () => {
  return useMutation<IDeleteCoordinatorResponse, unknown, IDeleteCoordinatorPayload>({
    mutationFn: async (payload: IDeleteCoordinatorPayload): Promise<IDeleteCoordinatorResponse> => {
      await AxiosFetcher<void>({ url: `/coordinator/${payload.coordinatorId}`, method: 'DELETE' });
    }
  });
};
