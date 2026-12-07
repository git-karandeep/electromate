import { PRODUCTS } from '@electromate/shared';

export const pageLabel = (index: number, total: number): string => {
  if (index === 0) return 'Cover';
  if (index >= total - 1) return 'Back cover';
  return index + 1 < total - 1 ? `Pages ${index + 1}–${index + 2}` : `Page ${index + 1}`;
};

export const progressPercent = (index: number, total: number): number => ((index + 1) / total) * 100;

export const activeCategoryForPage = (index: number, total: number): number | null => {
  if (index <= 0 || index >= total - 1) return null;
  return PRODUCTS[index - 1]?.categoryId ?? null;
};

/** First flipbook page index (after the cover) that shows a product of the given category. */
export const firstPageForCategory = (categoryIndex: number): number =>
  1 + Math.max(0, PRODUCTS.findIndex((product) => product.categoryId === categoryIndex));
