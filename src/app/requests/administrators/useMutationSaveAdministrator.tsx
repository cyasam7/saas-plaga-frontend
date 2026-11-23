import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { IAdministratorForm } from 'src/app/requests/administrators/types';

export type ISaveAdministratorPayload = IAdministratorForm;

/** Espejo de `ISaveAdministratorResponse` (api/.../administrator/application/SaveAdministrator.ts). */
export interface ISaveAdministratorResponse {
  id: string;
}

export const useMutationSaveAdministrator = () => {
  return useMutation<ISaveAdministratorResponse, unknown, ISaveAdministratorPayload>({
    mutationFn: (payload: ISaveAdministratorPayload) =>
      AxiosFetcher<ISaveAdministratorResponse>({ url: '/administrator', method: 'PUT', data: payload })
  });
};
