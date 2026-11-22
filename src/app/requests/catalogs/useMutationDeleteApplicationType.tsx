import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteApplicationTypePayload {
  id: string;
}

export type IDeleteApplicationTypeResponse = void;

export const useMutationDeleteApplicationType = () => {
  return useMutation<IDeleteApplicationTypeResponse, unknown, IDeleteApplicationTypePayload>({
    mutationFn: async (payload: IDeleteApplicationTypePayload): Promise<IDeleteApplicationTypeResponse> => {
      await AxiosFetcher<void>({ url: `/application-type/${payload.id}`, method: 'DELETE' });
    }
  });
};
