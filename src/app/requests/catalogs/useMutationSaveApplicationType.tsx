import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ISaveNamedCatalogPayload } from 'src/app/requests/catalogs/types';

export type ISaveApplicationTypePayload = ISaveNamedCatalogPayload;

export type ISaveApplicationTypeResponse = void;

export const useMutationSaveApplicationType = () => {
  return useMutation<ISaveApplicationTypeResponse, unknown, ISaveApplicationTypePayload>({
    mutationFn: async (payload: ISaveApplicationTypePayload): Promise<ISaveApplicationTypeResponse> => {
      await AxiosFetcher<void>({ url: '/application-type', method: 'POST', data: payload });
    }
  });
};
