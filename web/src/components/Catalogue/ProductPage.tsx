import { CATEGORIES, productPricePaise, type Product } from '@electromate/shared';
import { productArtSvg } from '../../data/art';
import { formatPaise } from '../../lib/format';
import { iconSvgMarkup } from '../Icon';

export function ProductPage({ product }: { product: Product }) {
  const category = CATEGORIES[product.categoryId];
  const inStock = product.availability === 'In stock';
  return (
    <div className="product-page-inner">
      <small>{category?.name}</small>
      <div className="product-art" dangerouslySetInnerHTML={{ __html: productArtSvg(product.artKey) }} />
      <h3>{product.name}</h3>
      <p>{product.description}</p>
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
