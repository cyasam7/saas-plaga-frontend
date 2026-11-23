import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { administratorKeys } from 'src/app/requests/administrators/keys';
import { IAdministratorForm } from 'src/app/requests/administrators/types';

export interface IGetAdministratorFormPayload {
  administratorId: string;
}

/** Espejo de `IGetAdministratorFormResponse` (api/.../administrator/application/GetAdministratorForm.ts). */
export interface IGetAdministratorFormResponse {
  form: IAdministratorForm;
}

export const useQueryGetAdministratorForm = (payload: IGetAdministratorFormPayload, enabled?: boolean) => {
  return useQuery<IGetAdministratorFormResponse>({
    queryKey: administratorKeys.form(payload.administratorId),
    queryFn: () =>
      AxiosFetcher<IGetAdministratorFormResponse>({
        url: `/administrator/${payload.administratorId}/form`,
        method: 'GET'
      }),
    enabled
  });
};
