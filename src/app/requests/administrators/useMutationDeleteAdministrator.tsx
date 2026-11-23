import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteAdministratorPayload {
  administratorId: string;
}

export type IDeleteAdministratorResponse = void;

export const useMutationDeleteAdministrator = () => {
  return useMutation<IDeleteAdministratorResponse, unknown, IDeleteAdministratorPayload>({
    mutationFn: async (payload: IDeleteAdministratorPayload): Promise<IDeleteAdministratorResponse> => {
      await AxiosFetcher<void>({ url: `/administrator/${payload.administratorId}`, method: 'DELETE' });
    }
  });
};
