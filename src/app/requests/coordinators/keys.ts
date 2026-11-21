/** Query keys del dominio de coordinadores. Todas cuelgan de `coordinatorKeys.all`. */
export const coordinatorKeys = {
  all: ['coordinators'] as const,
  lists: () => [...coordinatorKeys.all, 'list'] as const,
  list: (search: string) => [...coordinatorKeys.lists(), search] as const,
  form: (coordinatorId: string) => [...coordinatorKeys.all, 'form', coordinatorId] as const
};
