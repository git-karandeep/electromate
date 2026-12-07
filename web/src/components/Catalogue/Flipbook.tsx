import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PRODUCTS } from '@electromate/shared';
import type { PageFlip } from 'page-flip';
import { useCart } from '../../context/CartContext';
import { useFullscreen } from '../../hooks/useFullscreen';
import { activeCategoryForPage, firstPageForCategory } from '../../lib/pageLabel';
import { CATALOGUE_CATEGORY_EVENT } from '../../lib/catalogueEvents';
import { iconSvgMarkup } from '../Icon';
import { BackCover } from './BackCover';
import { CategoryTabs } from './CategoryTabs';
import { CoverPage } from './CoverPage';
import { FlipControls } from './FlipControls';
import { ProductPage } from './ProductPage';

const TOTAL_PAGES = PRODUCTS.length + 2;
const CART_ICON = iconSvgMarkup('cart');
const CHECK_ICON = iconSvgMarkup('check');

export function Flipbook() {
  const { addItem } = useCart();
  const bookRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);

  const pagesHtml = useMemo(() => {
    const cover = `<div class="pg" data-density="hard">${renderToStaticMarkup(<CoverPage />)}</div>`;
    const products = PRODUCTS.map(
      (product) => `<div class="pg">${renderToStaticMarkup(<ProductPage product={product} />)}</div>`,
    );
    const back = `<div class="pg" data-density="hard">${renderToStaticMarkup(<BackCover />)}</div>`;
    return [cover, ...products, back];
  }, []);

  useEffect(() => {
    const node = bookRef.current;
    if (!node) return undefined;
    let cancelled = false;
    let flip: PageFlip | null = null;

    const initialize = async () => {
      try {
        node.innerHTML = pagesHtml.join('');
        const module = await import('page-flip');
        const moduleShape = module as unknown as {
          PageFlip?: typeof PageFlip;
          default?: { PageFlip?: typeof PageFlip };
        };
        const PageFlipConstructor = moduleShape.PageFlip ?? moduleShape.default?.PageFlip;
        if (!PageFlipConstructor) throw new Error('PageFlip constructor unavailable');
        if (cancelled || !bookRef.current) return;
        flip = new PageFlipConstructor(node, {
          width: 400,
          height: 560,
          size: 'stretch',
          minWidth: 260,
          maxWidth: 520,
          minHeight: 380,
          maxHeight: 728,
          showCover: true,
          usePortrait: true,
          maxShadowOpacity: 0.45,
          mobileScrollSupport: false,
          clickEventForward: true,
          useMouseEvents: true,
          showPageCorners: true,
          disableFlipByClick: false,
          swipeDistance: 25,
          flippingTime: 800,
        });
        flip.loadFromHTML(Array.from(node.querySelectorAll<HTMLElement>('.pg')));
        flip.on('flip', (event) => setPageIndex(event.data));
        flipRef.current = flip;
        setPageIndex(0);
      } catch {
        if (!cancelled) setLoadFailed(true);
      }
    };

    void initialize();
    return () => {
      cancelled = true;
      flipRef.current = null;
      try {
        flip?.destroy();
      } catch {
        // The library may already have removed its managed DOM.
      }
      node.innerHTML = '';
    };
  }, [pagesHtml]);

  useEffect(() => {
    const node = bookRef.current;
    if (!node) return undefined;

    const stopAddPropagation = (event: Event) => {
      if ((event.target as Element | null)?.closest?.('.add')) event.stopPropagation();
    };
    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.('.add') as HTMLButtonElement | null;
      if (!button) return;
      const productId = Number(button.dataset.id);
      if (!Number.isInteger(productId)) return;
      addItem(productId);
      button.classList.add('ok');
      button.innerHTML = CHECK_ICON;
      window.setTimeout(() => {
        button.classList.remove('ok');
        button.innerHTML = CART_ICON;
      }, 1100);
    };

    node.addEventListener('mousedown', stopAddPropagation, true);
    node.addEventListener('touchstart', stopAddPropagation, true);
    node.addEventListener('pointerdown', stopAddPropagation, true);
    node.addEventListener('click', onClick);
    return () => {
      node.removeEventListener('mousedown', stopAddPropagation, true);
      node.removeEventListener('touchstart', stopAddPropagation, true);
      node.removeEventListener('pointerdown', stopAddPropagation, true);
      node.removeEventListener('click', onClick);
    };
  }, [addItem]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, .cart-drawer')) return;
      if (event.key === 'ArrowRight') flipRef.current?.flipNext();
      if (event.key === 'ArrowLeft') flipRef.current?.flipPrev();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const goToCategory = useCallback((categoryIndex: number) => {
    const firstProductIndex = PRODUCTS.findIndex((product) => product.categoryId === categoryIndex);
    if (firstProductIndex === -1) return;
    flipRef.current?.flip(1 + firstProductIndex);
  }, []);

  useEffect(() => {
    const listener = (event: Event) => {
      const categoryIndex = (event as CustomEvent<number>).detail;
      if (Number.isInteger(categoryIndex)) goToCategory(categoryIndex);
    };
    window.addEventListener(CATALOGUE_CATEGORY_EVENT, listener);
    return () => window.removeEventListener(CATALOGUE_CATEGORY_EVENT, listener);
  }, [goToCategory]);

  const { toggleFullscreen } = useFullscreen(panelRef, () => flipRef.current?.update());
  const activeCategory = activeCategoryForPage(pageIndex, TOTAL_PAGES);

  return (
    <>
      <CategoryTabs activeCategory={activeCategory} onSelect={goToCategory} />
      <div className="flipbook-panel" ref={panelRef}>
        <div className="book" ref={bookRef}>
          {loadFailed ? <p className="empty-message">The catalogue could not load. Check your connection and refresh.</p> : null}
        </div>
        {loadFailed ? <p className="empty-message catalogue-fallback">The catalogue could not load. Check your connection and refresh.</p> : null}
        <FlipControls
          pageIndex={pageIndex}
          totalPages={TOTAL_PAGES}
          onPrevious={() => flipRef.current?.flipPrev()}
          onNext={() => flipRef.current?.flipNext()}
          onFullscreen={toggleFullscreen}
        />
      </div>
    </>
  );
}
