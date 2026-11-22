import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IChangeUserPasswordPayload {
  userId: string;
  /** Cuerpo: `ChangePasswordDTO` (api/.../user/infrastructure/UserDto.ts). */
  password: string;
}

export type IChangeUserPasswordResponse = void;

export const useMutationChangeUserPassword = () => {
  return useMutation<IChangeUserPasswordResponse, unknown, IChangeUserPasswordPayload>({
    mutationFn: async (payload: IChangeUserPasswordPayload): Promise<IChangeUserPasswordResponse> => {
      await AxiosFetcher<void>({
        url: `/user/change-password/${payload.userId}`,
        method: 'PATCH',
        data: { password: payload.password }
      });
    }
  });
};
