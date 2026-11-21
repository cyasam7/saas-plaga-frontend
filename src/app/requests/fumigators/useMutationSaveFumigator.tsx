import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { IFumigatorForm } from 'src/app/requests/fumigators/types';

export type ISaveFumigatorPayload = IFumigatorForm;

/** Espejo de `ISaveFumigatorResponse` (api/.../fumigator/application/SaveFumigator.ts). */
export interface ISaveFumigatorResponse {
  id: string;
}

/** `PUT /fumigator`: crea (con su usuario) o, con `id`, actualiza un fumigador. */
export const useMutationSaveFumigator = () => {
  return useMutation<ISaveFumigatorResponse, unknown, ISaveFumigatorPayload>({
    mutationFn: (payload: ISaveFumigatorPayload) =>
      AxiosFetcher<ISaveFumigatorResponse>({ url: '/fumigator', method: 'PUT', data: payload })
  });
};
