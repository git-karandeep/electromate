import type { OrderResponse } from '@electromate/shared';
import { formatPaise } from '../../lib/format';

export function OrderConfirmation({ order, onContinue }: { order: OrderResponse; onContinue: () => void }) {
  return (
    <div className="order-confirmation">
      <h3>Thank you, your order is placed</h3>
      <p><strong>Order number {order.orderNumber}</strong></p>
      <p>Status: Placed</p>
      <ul>
        {order.items.map((item) => (
          <li key={item.productId}>
            {item.name} × {item.quantity} — {formatPaise(item.lineTotalPaise)}
          </li>
        ))}
      </ul>
      <p className="confirmation-total">Total {formatPaise(order.totalPaise)}</p>
      <p>Electromate will contact you to arrange payment. No online payment is taken.</p>
      <button type="button" className="checkout-button" onClick={onContinue}>
        Continue shopping
      </button>
    </div>
  );
}
