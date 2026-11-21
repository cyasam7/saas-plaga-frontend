/** Query keys del dominio de fumigadores. Todas cuelgan de `fumigatorKeys.all`. */
export const fumigatorKeys = {
  all: ['fumigators'] as const,
  lists: () => [...fumigatorKeys.all, 'list'] as const,
  list: (search: string) => [...fumigatorKeys.lists(), search] as const,
  form: (fumigatorId: string) => [...fumigatorKeys.all, 'form', fumigatorId] as const
};
