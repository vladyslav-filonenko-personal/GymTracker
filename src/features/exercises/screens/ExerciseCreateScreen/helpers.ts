export const hasName = (items: { name: string }[], name: string): boolean =>
  items.some(item => item.name.toLowerCase() === name.trim().toLowerCase());
