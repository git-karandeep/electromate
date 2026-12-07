import { useCallback, useRef, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/Cart/CartDrawer';
import { Catalogue } from './components/Catalogue/Catalogue';
import { BrandStatement } from './components/BrandStatement';
import { DoodleBackground } from './components/DoodleBackground';
import { FeaturedCategories } from './components/FeaturedCategories';
import { Hero } from './components/Hero/Hero';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { SvgGradientDefs } from './data/art';
import { WhyElectromate } from './components/WhyElectromate';

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement | null>(null);

  const closeCart = useCallback(() => {
    setCartOpen(false);
    window.requestAnimationFrame(() => cartButtonRef.current?.focus());
  }, []);

  return (
    <CartProvider>
      <SvgGradientDefs />
      <DoodleBackground />
      <Header onOpenCart={() => setCartOpen(true)} cartButtonRef={cartButtonRef} />
      <main>
        <Hero />
        <Catalogue />
        <FeaturedCategories />
        <WhyElectromate />
        <BrandStatement />
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={closeCart} />
    </CartProvider>
  );
}
