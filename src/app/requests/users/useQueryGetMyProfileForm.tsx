import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { userKeys } from 'src/app/requests/users/keys';
import { IMyProfileForm } from 'src/app/requests/users/types';

/** Espejo de `IGetMyProfileFormResponse` (api/.../user/application/GetMyProfileForm.ts). */
export interface IGetMyProfileFormResponse {
  form: IMyProfileForm;
}

/** `GET /user/me/form`: datos del usuario de la sesión. */
export const useQueryGetMyProfileForm = (enabled?: boolean) => {
  return useQuery<IGetMyProfileFormResponse>({
    queryKey: userKeys.myProfileForm(),
    queryFn: () => AxiosFetcher<IGetMyProfileFormResponse>({ url: '/user/me/form', method: 'GET' }),
    enabled
  });
};
