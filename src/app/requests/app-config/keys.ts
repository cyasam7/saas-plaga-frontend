export const appConfigKeys = {
  all: ['app-config'] as const,
  account: (tenantId: string) => [...appConfigKeys.all, 'account', tenantId] as const
};
