import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';
import { IBranchForm } from 'src/app/requests/branches/types';

export interface IUpdateBranchFormPayload {
  branchId: string;
  form: IBranchForm;
}

export type IUpdateBranchFormResponse = void;

export const useMutationUpdateBranchForm = () => {
  return useMutation<IUpdateBranchFormResponse, unknown, IUpdateBranchFormPayload>({
    mutationFn: async (payload: IUpdateBranchFormPayload): Promise<IUpdateBranchFormResponse> => {
      await AxiosFetcher<void>({ url: `/branch/${payload.branchId}`, method: 'PUT', data: payload.form });
    }
  });
};
