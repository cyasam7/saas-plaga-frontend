import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { appConfigKeys } from 'src/app/requests/app-config/keys';

export interface IGetAccountConfigPayload {
  /** Solo separa la caché por tenant: el API toma el tenant de la sesión. */
  tenantId: string;
}

/** Espejo de `IResponseGetConfigAccount` (api/.../app-config/application/GetAccountConfig.ts). */
export interface IGetAccountConfigResponse {
  name: string;
  address: string;
  /** URL del logo. */
  logo: string;
  licenseSanitary: string;
  primaryColor: string;
  secondaryColor: string;
}

/** `GET /app-config/account`: datos de la empresa y colores de los reportes. */
export const useQueryGetAccountConfig = (payload: IGetAccountConfigPayload, enabled?: boolean) => {
  return useQuery<IGetAccountConfigResponse>({
    queryKey: appConfigKeys.account(payload.tenantId),
    queryFn: () =>
      AxiosFetcher<IGetAccountConfigResponse>({
        url: '/app-config/account',
        method: 'GET'
      }),
    enabled
  });
};
