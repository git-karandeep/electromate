import { siteConfig } from '../../config/site';

export function MobileNav({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <nav className={`main-nav mobile-nav ${open ? 'open' : ''}`} aria-label="Main">
      {siteConfig.navigation.map((item) => (
        <a key={item.href} href={item.href} onClick={onNavigate}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
