export const administratorKeys = {
  all: ['administrators'] as const,
  lists: () => [...administratorKeys.all, 'list'] as const,
  list: (search: string) => [...administratorKeys.lists(), search] as const,
  form: (administratorId: string) => [...administratorKeys.all, 'form', administratorId] as const
};
