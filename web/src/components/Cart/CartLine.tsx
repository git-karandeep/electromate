import type { Product } from '@electromate/shared';
import { productPricePaise } from '@electromate/shared';
import { formatPaise } from '../../lib/format';
import { ProductImage } from '../ProductImage';

export function CartLine({
  product,
  quantity,
  onSetQuantity,
  onRemove,
}: {
  product: Product;
  quantity: number;
  onSetQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="cart-line">
      <div className="cart-thumb">
        <ProductImage image={product.image} artKey={product.artKey} sizes="64px" alt={product.name} />
      </div>
      <div>
        <b>{product.name}</b>
        <span className="unit-price">{formatPaise(productPricePaise(product))}</span>
        <div className="quantity-control">
          <button type="button" aria-label={`Decrease quantity of ${product.name}`} onClick={() => onSetQuantity(quantity - 1)}>
            −
          </button>
          <span aria-label={`Quantity ${quantity}`}>{quantity}</span>
          <button type="button" aria-label={`Increase quantity of ${product.name}`} onClick={() => onSetQuantity(quantity + 1)}>
            +
          </button>
        </div>
      </div>
      <button type="button" className="remove-line" onClick={onRemove}>
        Remove
      </button>
    </div>
  );
}
