/** Códigos de rol que envía y acepta el API (`ERoleCode` en `api/.../_shared/auth/domain/RoleEntity.ts`). */
export enum ERoleCode {
  SUPER_ADMIN = 'RL000',
  ADMIN_TENANT = 'RL001',
  FUMIGATOR_TENANT = 'RL002',
  COORDINATOR_TENANT = 'RL003'
}

/** `form` de GET /user/me/form y cuerpo de PUT /user/me (`SaveMyProfileDTO`): misma estructura en ambos. */
export interface IMyProfileForm {
  name: string;
  email: string;
  phone: string;
}
