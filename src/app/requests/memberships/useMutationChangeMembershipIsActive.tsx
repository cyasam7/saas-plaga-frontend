import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

export interface IChangeMembershipIsActivePayload {
  membershipId: string;
  /** Cuerpo: `ChangeIsActiveMembershipDTO` (api/.../membership/infrastructure/MembershipDTO.ts). */
  isActive: boolean;
  tenantId: string;
}

export type IChangeMembershipIsActiveResponse = void;

export const useMutationChangeMembershipIsActive = () => {
  return useMutation<IChangeMembershipIsActiveResponse, unknown, IChangeMembershipIsActivePayload>({
    mutationFn: async (payload: IChangeMembershipIsActivePayload): Promise<IChangeMembershipIsActiveResponse> => {
      await AxiosFetcher<void>({
        url: `/membership/is-active/${payload.membershipId}`,
        method: 'PATCH',
        data: { isActive: payload.isActive, tenantId: payload.tenantId }
      });
    }
  });
};
