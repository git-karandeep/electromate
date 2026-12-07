import { useState, type MutableRefObject } from 'react';
import { siteConfig } from '../../config/site';
import { Icon } from '../Icon';
import { Logo } from '../Logo';
import { CartButton } from '../Cart/CartButton';
import { MobileNav } from './MobileNav';

export function Header({ onOpenCart, cartButtonRef }: { onOpenCart: () => void; cartButtonRef: MutableRefObject<HTMLButtonElement | null> }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <a href="#home" aria-label="Electromate home" className="header-logo">
        <Logo height={34} />
      </a>
      <nav className="main-nav desktop-nav" aria-label="Main">
        {siteConfig.navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <MobileNav open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      <div className="header-icons">
        <a className="icon-button" href="#products" aria-label="Search products">
          <Icon name="search" />
        </a>
        <a className="icon-button" href="#contact" aria-label="Account">
          <Icon name="account" />
        </a>
        <CartButton onClick={onOpenCart} buttonRef={cartButtonRef} />
        <button
          type="button"
          className="icon-button burger"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}
