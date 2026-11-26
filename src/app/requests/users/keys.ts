/** Query keys del dominio de usuarios. Todas cuelgan de `userKeys.all`. */
export const userKeys = {
  all: ['users'] as const,
  myProfileForm: () => [...userKeys.all, 'my-profile-form'] as const
};
