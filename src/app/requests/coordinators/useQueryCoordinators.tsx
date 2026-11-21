import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { coordinatorKeys } from 'src/app/requests/coordinators/keys';

export interface ICoordinatorsPayload {
  search: string;
}

/** Espejo de `IGetCoordinatorsResponse[]` (api/.../coordinator/application/GetCoordinators.ts). */
export type ICoordinatorsResponse = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  companyBranch: {
    id: string;
    name: string;
  };
}[];

/** `GET /coordinator`: coordinadores del tenant, filtrados por nombre, correo o teléfono. */
export const useQueryCoordinators = (payload: ICoordinatorsPayload, enabled?: boolean) => {
  return useQuery<ICoordinatorsResponse>({
    queryKey: coordinatorKeys.list(payload.search),
    queryFn: () =>
      AxiosFetcher<ICoordinatorsResponse>({
        url: '/coordinator',
        method: 'GET',
        params: payload.search ? { search: payload.search } : undefined
      }),
    keepPreviousData: true,
    enabled
  });
};
