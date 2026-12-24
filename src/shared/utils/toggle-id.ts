export const toggleId = (ids: ReadonlySet<number>, id: number): ReadonlySet<number> => {
  const next = new Set(ids);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
};
