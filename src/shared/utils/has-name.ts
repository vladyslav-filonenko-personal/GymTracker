const normalizeName = (name: string): string => name.trim().toLowerCase();

// Compares in JavaScript, because lower() in SQLite handles only ASCII and fails for Ukrainian names.
export const hasName = (items: { name: string }[], name: string): boolean => {
  const normalizedName = normalizeName(name);

  return items.some(item => normalizeName(item.name) === normalizedName);
};
