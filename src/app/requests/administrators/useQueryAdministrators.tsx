import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { administratorKeys } from 'src/app/requests/administrators/keys';

export interface IAdministratorsPayload {
  search: string;
}

/** Espejo de `IGetAdministratorsResponse[]` (api/.../administrator/application/GetAdministrators.ts). */
export type IAdministratorsResponse = {
  /** Id del usuario. */
  id: string;
  name: string;
  email: string;
  phone: string;
  /** `81 2345 6789`: listo para mostrar. */
  phoneFormatted: string;
  isActive: boolean;
}[];

export const useQueryAdministrators = (payload: IAdministratorsPayload, enabled?: boolean) => {
  return useQuery<IAdministratorsResponse>({
    queryKey: administratorKeys.list(payload.search),
    queryFn: () =>
      AxiosFetcher<IAdministratorsResponse>({
        url: '/administrator',
        method: 'GET',
        params: payload.search ? { search: payload.search } : undefined
      }),
    keepPreviousData: true,
    enabled
  });
};
