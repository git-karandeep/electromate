import { Flipbook } from './Flipbook';

export function Catalogue() {
  return (
    <section id="products" className="page-section catalogue-section">
      <div className="wrap">
        <div className="section-title">
          <h2>The Electromate Catalogue</h2>
          <p>Click a page edge, swipe, or use the arrows to turn the page.</p>
        </div>
        <Flipbook />
      </div>
    </section>
  );
}
