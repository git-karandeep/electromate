import { useEffect, useRef, useState } from 'react';
import type { OrderResponse } from '@electromate/shared';
import { useCart } from '../../context/CartContext';
import { useLockedFocus } from '../../hooks/useLockedFocus';
import { formatPaise } from '../../lib/format';
import { Icon } from '../Icon';
import { CartLine } from './CartLine';
import { CheckoutForm } from './CheckoutForm';
import { OrderConfirmation } from './OrderConfirmation';
import { OrderSummary } from './OrderSummary';

type DrawerView = 'cart' | 'details' | 'success';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cart = useCart();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<DrawerView>('cart');
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [submissionFailed, setSubmissionFailed] = useState(false);

  useLockedFocus(drawerRef, open);

  useEffect(() => {
    if (!open) return undefined;
    setView('cart');
    setSubmissionFailed(false);
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || view === 'cart') return;
    headingRef.current?.focus();
  }, [view, open]);

  const orderItems = cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity }));

  const handleSuccess = (createdOrder: OrderResponse) => {
    cart.clearCart();
    try {
      if (createdOrder.lookupToken) {
        window.localStorage.setItem('em-last-order', JSON.stringify({ orderNumber: createdOrder.orderNumber, lookupToken: createdOrder.lookupToken }));
      }
    } catch {
      // Remembering the order reference is best-effort.
    }
    setOrder(createdOrder);
    setSubmissionFailed(false);
    setView('success');
  };

  const renderCartView = () => (
    <>
      <div className="drawer-lines">
        {cart.linesWithProducts.length === 0 ? (
          <p className="empty-message">Your cart is empty. Add something from the catalogue.</p>
        ) : (
          cart.linesWithProducts.map((line) => (
            <CartLine
              key={line.productId}
              product={line.product}
              quantity={line.quantity}
              onSetQuantity={(quantity) => cart.setQuantity(line.productId, quantity)}
              onRemove={() => cart.removeItem(line.productId)}
            />
          ))
        )}
      </div>
      <div className="drawer-footer">
        <p><span>Subtotal</span><span>{formatPaise(cart.subtotalPaise)}</span></p>
        <button type="button" className="checkout-button" disabled={cart.items.length === 0} onClick={() => setView('details')}>
          Checkout
        </button>
      </div>
    </>
  );

  const renderDetailsView = () => (
    <div className="drawer-details-view">
      {submissionFailed ? (
        <div className="checkout-error" role="alert">
          We could not place your order. Your cart is saved, please try again.
        </div>
      ) : null}
      <button type="button" className="back-link" onClick={() => setView('cart')}>
        ← Back to cart
      </button>
      <div className="checkout-layout">
        <CheckoutForm items={orderItems} onSuccess={handleSuccess} onFailure={() => setSubmissionFailed(true)} />
        <OrderSummary lines={cart.linesWithProducts} subtotalPaise={cart.subtotalPaise} />
      </div>
    </div>
  );

  return (
    <>
      <div className={`cart-overlay ${open ? 'on' : ''}`} onClick={onClose} aria-hidden="true"></div>
      <aside className={`cart-drawer ${open ? 'on' : ''}`} ref={drawerRef} role="dialog" aria-modal="true" aria-label="Shopping cart" aria-hidden={!open}>
        <div className="drawer-header">
          <h2 ref={headingRef} tabIndex={-1}>
            {view === 'cart' ? 'Your cart' : view === 'details' ? 'Your details' : 'Order placed'}
          </h2>
          <button type="button" className="icon-button" aria-label="Close cart" onClick={onClose} ref={closeButtonRef}>
            <Icon name="close" />
          </button>
        </div>
        {view === 'cart' ? renderCartView() : null}
        {view === 'details' ? renderDetailsView() : null}
        {view === 'success' && order ? <OrderConfirmation order={order} onContinue={onClose} /> : null}
      </aside>
    </>
  );
}
