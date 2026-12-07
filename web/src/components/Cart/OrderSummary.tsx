import type { CartLine } from '../../context/CartContext';
import type { Product } from '@electromate/shared';
import { formatPaise } from '../../lib/format';

export function OrderSummary({
  lines,
  subtotalPaise,
}: {
  lines: Array<CartLine & { product: Product; lineTotalPaise: number }>;
  subtotalPaise: number;
}) {
  return (
    <aside className="order-summary" aria-label="Order summary">
      <h3>Order summary</h3>
      <ul>
        {lines.map((line) => (
          <li key={line.productId}>
            <span>
              {line.product.name} × {line.quantity}
            </span>
            <span>{formatPaise(line.lineTotalPaise)}</span>
          </li>
        ))}
      </ul>
      <p><span>Subtotal</span><span>{formatPaise(subtotalPaise)}</span></p>
      <p><span>Shipping</span><span>Free</span></p>
      <p className="summary-total"><span>Total</span><span>{formatPaise(subtotalPaise)}</span></p>
    </aside>
  );
}
