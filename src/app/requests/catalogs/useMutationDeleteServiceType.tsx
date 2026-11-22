import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteServiceTypePayload {
  id: string;
}

export type IDeleteServiceTypeResponse = void;

export const useMutationDeleteServiceType = () => {
  return useMutation<IDeleteServiceTypeResponse, unknown, IDeleteServiceTypePayload>({
    mutationFn: async (payload: IDeleteServiceTypePayload): Promise<IDeleteServiceTypeResponse> => {
      await AxiosFetcher<void>({ url: `/service-type/${payload.id}`, method: 'DELETE' });
    }
  });
};
