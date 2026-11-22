export const membershipKeys = {
  all: ['memberships'] as const,
  datagrid: () => [...membershipKeys.all, 'datagrid'] as const
};
