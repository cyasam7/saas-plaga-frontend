import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteInsecticideTypePayload {
  id: string;
}

export type IDeleteInsecticideTypeResponse = void;

export const useMutationDeleteInsecticideType = () => {
  return useMutation<IDeleteInsecticideTypeResponse, unknown, IDeleteInsecticideTypePayload>({
    mutationFn: async (payload: IDeleteInsecticideTypePayload): Promise<IDeleteInsecticideTypeResponse> => {
      await AxiosFetcher<void>({ url: `/insecticide-type/${payload.id}`, method: 'DELETE' });
    }
  });
};
