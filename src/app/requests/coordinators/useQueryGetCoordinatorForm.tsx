import { useQuery } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { coordinatorKeys } from 'src/app/requests/coordinators/keys';
import { ICoordinatorForm } from 'src/app/requests/coordinators/types';

export interface IGetCoordinatorFormPayload {
  coordinatorId: string;
}

/** Espejo de `IGetCoordinatorFormResponse` (api/.../coordinator/application/GetCoordinatorForm.ts). */
export interface IGetCoordinatorFormResponse {
  form: ICoordinatorForm;
}

/** `GET /coordinator/:id/form`: valores editables de un coordinador. */
export const useQueryGetCoordinatorForm = (payload: IGetCoordinatorFormPayload, enabled?: boolean) => {
  return useQuery<IGetCoordinatorFormResponse>({
    queryKey: coordinatorKeys.form(payload.coordinatorId),
    queryFn: () =>
      AxiosFetcher<IGetCoordinatorFormResponse>({
        url: `/coordinator/${payload.coordinatorId}/form`,
        method: 'GET'
      }),
    enabled
  });
};
