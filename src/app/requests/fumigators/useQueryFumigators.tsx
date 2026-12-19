import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { fumigatorKeys } from 'src/app/requests/fumigators/keys';

export interface IFumigatorsPayload {
  search: string;
}

/** Espejo de `IGetFumigatorsResponse[]` (api/.../fumigator/application/GetFumigators.ts). */
export type IFumigatorsResponse = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  /** `81 2345 6789`: listo para mostrar. */
  phoneFormatted: string;
  isActive: boolean;
  companyBranch: {
    id: string;
    name: string;
  };
  /** URL de la firma; `null` si aún no firma. */
  signature: string | null;
}[];

export const useQueryFumigators = (payload: IFumigatorsPayload, enabled?: boolean) => {
  return useQuery<IFumigatorsResponse>({
    queryKey: fumigatorKeys.list(payload.search),
    queryFn: () =>
      AxiosFetcher<IFumigatorsResponse>({
        url: '/fumigator',
        method: 'GET',
        params: payload.search ? { search: payload.search } : undefined
      }),
    keepPreviousData: true,
    enabled
  });
};
