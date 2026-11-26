import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { IMyProfileForm } from 'src/app/requests/users/types';

export type ISaveMyProfilePayload = IMyProfileForm;

export type ISaveMyProfileResponse = void;

/** `PUT /user/me`: reemplaza nombre, correo y teléfono del usuario de la sesión. */
export const useMutationSaveMyProfile = () => {
  return useMutation<ISaveMyProfileResponse, unknown, ISaveMyProfilePayload>({
    mutationFn: (payload: ISaveMyProfilePayload) =>
      AxiosFetcher<ISaveMyProfileResponse>({ url: '/user/me', method: 'PUT', data: payload })
  });
};
