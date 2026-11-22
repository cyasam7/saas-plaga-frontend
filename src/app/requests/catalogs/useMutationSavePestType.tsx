import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { ISaveNamedCatalogPayload } from 'src/app/requests/catalogs/types';

export type ISavePestTypePayload = ISaveNamedCatalogPayload;

export type ISavePestTypeResponse = void;

export const useMutationSavePestType = () => {
  return useMutation<ISavePestTypeResponse, unknown, ISavePestTypePayload>({
    mutationFn: async (payload: ISavePestTypePayload): Promise<ISavePestTypeResponse> => {
      await AxiosFetcher<void>({ url: '/plague-type', method: 'POST', data: payload });
    }
  });
};
