import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteCoordinatorPayload {
  coordinatorId: string;
}

/** `DELETE /coordinator/:id` no devuelve cuerpo. */
export type IDeleteCoordinatorResponse = void;

/** `DELETE /coordinator/:id`: elimina el coordinador y su usuario. */
export const useMutationDeleteCoordinator = () => {
  return useMutation<IDeleteCoordinatorResponse, unknown, IDeleteCoordinatorPayload>({
    mutationFn: async (payload: IDeleteCoordinatorPayload): Promise<IDeleteCoordinatorResponse> => {
      await AxiosFetcher<void>({ url: `/coordinator/${payload.coordinatorId}`, method: 'DELETE' });
    }
  });
};
