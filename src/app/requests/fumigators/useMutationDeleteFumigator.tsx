import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteFumigatorPayload {
  fumigatorId: string;
}

export type IDeleteFumigatorResponse = void;

export const useMutationDeleteFumigator = () => {
  return useMutation<IDeleteFumigatorResponse, unknown, IDeleteFumigatorPayload>({
    mutationFn: async (payload: IDeleteFumigatorPayload): Promise<IDeleteFumigatorResponse> => {
      await AxiosFetcher<void>({ url: `/fumigator/${payload.fumigatorId}`, method: 'DELETE' });
    }
  });
};
