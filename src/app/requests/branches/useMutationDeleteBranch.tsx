import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IDeleteBranchPayload {
  branchId: string;
}

export type IDeleteBranchResponse = void;

export const useMutationDeleteBranch = () => {
  return useMutation<IDeleteBranchResponse, unknown, IDeleteBranchPayload>({
    mutationFn: async (payload: IDeleteBranchPayload): Promise<IDeleteBranchResponse> => {
      await AxiosFetcher<void>({ url: `/branch/${payload.branchId}`, method: 'DELETE' });
    }
  });
};
