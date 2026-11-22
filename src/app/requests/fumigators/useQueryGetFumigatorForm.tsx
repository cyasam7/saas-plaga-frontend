import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { fumigatorKeys } from 'src/app/requests/fumigators/keys';
import { IFumigatorForm } from 'src/app/requests/fumigators/types';

export interface IGetFumigatorFormPayload {
  fumigatorId: string;
}

/** Espejo de `IGetFumigatorFormResponse` (api/.../fumigator/application/GetFumigatorForm.ts). */
export interface IGetFumigatorFormResponse {
  form: IFumigatorForm;
}

export const useQueryGetFumigatorForm = (payload: IGetFumigatorFormPayload, enabled?: boolean) => {
  return useQuery<IGetFumigatorFormResponse>({
    queryKey: fumigatorKeys.form(payload.fumigatorId),
    queryFn: () =>
      AxiosFetcher<IGetFumigatorFormResponse>({
        url: `/fumigator/${payload.fumigatorId}/form`,
        method: 'GET'
      }),
    enabled
  });
};
