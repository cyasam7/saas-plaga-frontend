export const tenantKeys = {
  all: ['tenants'] as const,
  byUser: (userId: string) => [...tenantKeys.all, 'by-user', userId] as const
};
