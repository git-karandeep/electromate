import { siteConfig } from '../config/site';

export function BrandStatement() {
  return (
    <div className="brand-statement">
      <h2>{siteConfig.tagline}</h2>
    </div>
  );
}
