import { useEffect, useRef, type MutableRefObject } from 'react';
import { useCart } from '../../context/CartContext';
import { Icon } from '../Icon';

export function CartButton({ onClick, buttonRef }: { onClick: () => void; buttonRef?: MutableRefObject<HTMLButtonElement | null> }) {
  const { count } = useCart();
  const badgeRef = useRef<HTMLSpanElement>(null);
  const previousCount = useRef(count);

  useEffect(() => {
    if (previousCount.current === count) return;
    previousCount.current = count;
    const badge = badgeRef.current;
    if (!badge) return;
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  }, [count]);

  return (
    <button type="button" className="icon-button" id="cart-button" aria-label="Open cart" onClick={onClick} ref={buttonRef}>
      <Icon name="cart" />
      <span className="cart-count" ref={badgeRef} aria-label={`${count} cart items`}>
        {count}
      </span>
    </button>
  );
}
