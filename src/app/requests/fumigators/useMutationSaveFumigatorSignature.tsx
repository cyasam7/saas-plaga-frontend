import { useMutation } from 'react-query';

import { AxiosFetcher } from 'src/app/shared/fetcher';

/** `multipart/form-data` con la imagen en el campo `file`. El llamador arma el `FormData`. */
export interface ISaveFumigatorSignaturePayload {
  fumigatorId: string;
  formData: FormData;
}

/** `POST /fumigator/:id/signature` no devuelve cuerpo. */
export type ISaveFumigatorSignatureResponse = void;

/** `POST /fumigator/:id/signature`: guarda (o reemplaza) la firma del fumigador. */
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
