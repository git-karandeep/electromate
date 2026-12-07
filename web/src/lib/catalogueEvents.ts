export const CATALOGUE_CATEGORY_EVENT = 'electromate:catalogue-category';

export const requestCatalogueCategory = (categoryIndex: number): void => {
  window.dispatchEvent(new CustomEvent<number>(CATALOGUE_CATEGORY_EVENT, { detail: categoryIndex }));
};
