import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ICoordinatorForm } from 'src/app/requests/coordinators/types';

export type ISaveCoordinatorPayload = ICoordinatorForm;

/** Espejo de `ISaveCoordinatorResponse` (api/.../coordinator/application/SaveCoordinator.ts). */
export interface ISaveCoordinatorResponse {
  id: string;
}

export const useMutationSaveCoordinator = () => {
  return useMutation<ISaveCoordinatorResponse, unknown, ISaveCoordinatorPayload>({
    mutationFn: (payload: ISaveCoordinatorPayload) =>
      AxiosFetcher<ISaveCoordinatorResponse>({ url: '/coordinator', method: 'PUT', data: payload })
  });
};
