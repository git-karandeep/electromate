import type { ArtKey, ProductImage as ProductImageData } from '@electromate/shared';
import { ProductArt } from '../data/art';

export function ProductImage({
  image,
  artKey,
  className,
  loading = 'lazy',
  alt,
  sizes,
}: {
  image: ProductImageData | null;
  artKey: ArtKey;
  className?: string;
  loading?: 'eager' | 'lazy';
  alt?: string;
  sizes?: string;
}) {
  if (!image) {
    return (
      <span className={className} role="img" aria-label={alt}>
        <ProductArt id={artKey} />
      </span>
    );
  }
  return (
    <img
      className={className}
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes ?? image.sizes}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt}
      loading={loading}
      decoding="async"
      draggable={false}
    />
  );
}
