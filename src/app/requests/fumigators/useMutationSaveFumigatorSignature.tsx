import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

/** `multipart/form-data` con la imagen en el campo `file`. El llamador arma el `FormData`. */
export interface ISaveFumigatorSignaturePayload {
  fumigatorId: string;
  formData: FormData;
}

export type ISaveFumigatorSignatureResponse = void;

export const useMutationSaveFumigatorSignature = () => {
  return useMutation<ISaveFumigatorSignatureResponse, unknown, ISaveFumigatorSignaturePayload>({
    mutationFn: async (payload: ISaveFumigatorSignaturePayload): Promise<ISaveFumigatorSignatureResponse> => {
      await AxiosFetcher<void>({
        url: `/fumigator/${payload.fumigatorId}/signature`,
        method: 'POST',
        data: payload.formData,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
  });
};
