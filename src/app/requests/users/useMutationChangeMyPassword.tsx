import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

/** Cuerpo: `ChangeMyPasswordDTO` (api/.../user/infrastructure/UserDto.ts). */
export interface IChangeMyPasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export type IChangeMyPasswordResponse = void;

/** `PUT /user/me/password`: cambia la contraseña propia y cierra las demás sesiones. */
export const useMutationChangeMyPassword = () => {
  return useMutation<IChangeMyPasswordResponse, unknown, IChangeMyPasswordPayload>({
    mutationFn: (payload: IChangeMyPasswordPayload) =>
      AxiosFetcher<IChangeMyPasswordResponse>({ url: '/user/me/password', method: 'PUT', data: payload })
  });
};
