import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeletePestTypePayload {
  id: string;
}

export type IDeletePestTypeResponse = void;

export const useMutationDeletePestType = () => {
  return useMutation<IDeletePestTypeResponse, unknown, IDeletePestTypePayload>({
    mutationFn: async (payload: IDeletePestTypePayload): Promise<IDeletePestTypeResponse> => {
      await AxiosFetcher<void>({ url: `/plague-type/${payload.id}`, method: 'DELETE' });
    }
  });
};
