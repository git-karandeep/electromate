import { CATEGORIES, PRODUCTS } from '@electromate/shared';
import { ProductArt } from '../data/art';
import { requestCatalogueCategory } from '../lib/catalogueEvents';

export function FeaturedCategories() {
  const openCategory = (index: number) => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => requestCatalogueCategory(index), 500);
  };

  return (
    <section id="categories" className="page-section">
      <div className="wrap">
        <div className="section-title">
          <h2>Featured categories</h2>
        </div>
        <div className="featured-category-row">
          {CATEGORIES.map((category, index) => {
            const firstProduct = PRODUCTS.find((product) => product.categoryId === category.id);
            return (
              <button key={category.id} type="button" onClick={() => openCategory(index)}>
                {firstProduct ? <ProductArt id={firstProduct.artKey} /> : null}
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
