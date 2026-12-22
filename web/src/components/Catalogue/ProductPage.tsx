import { CATEGORIES, productPricePaise, type Product } from '@electromate/shared';
import { formatPaise } from '../../lib/format';
import { iconSvgMarkup } from '../Icon';
import { ProductImage } from '../ProductImage';

function renderDescription(description: string) {
  const marker = '<br /><b>Specs:</b>';
  const markerIndex = description.indexOf(marker);
  if (markerIndex === -1) return description;

  return (
    <>
      {description.slice(0, markerIndex)}
      <br />
      <strong>Specs:</strong>
      {description.slice(markerIndex + marker.length)}
    </>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const category = CATEGORIES[product.categoryId];
  const inStock = product.availability === 'In stock';
  return (
    <div className="product-page-inner">
      <small>{category?.name}</small>
      <div className="product-art">
        <ProductImage image={product.image} artKey={product.artKey} alt={product.name} />
      </div>
      <h3>{product.name}</h3>
      <p>{renderDescription(product.description)}</p>
      <div className="product-buy-row">
        <b>{formatPaise(productPricePaise(product))}</b>
        <span className={`availability ${inStock ? '' : 'limited'}`}>
          <i></i>
          {product.availability}
        </span>
        <button type="button" className="add" data-id={product.id} aria-label={`Add ${product.name} to cart`} dangerouslySetInnerHTML={{ __html: iconSvgMarkup('cart') }} />
      </div>
      <div className="page-number">{product.id + 2}</div>
    </div>
  );
}
