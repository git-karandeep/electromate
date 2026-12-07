export const pageLabel = (index: number, total: number): string => {
  if (index === 0) return 'Cover';
  if (index >= total - 1) return 'Back cover';
  return index + 1 < total - 1 ? `Pages ${index + 1}–${index + 2}` : `Page ${index + 1}`;
};

export const progressPercent = (index: number, total: number): number => ((index + 1) / total) * 100;

export const activeCategoryForPage = (index: number, total: number): number | null => {
  if (index <= 0 || index >= total - 1) return null;
  return Math.min(5, Math.floor((index - 1) / 2));
};
