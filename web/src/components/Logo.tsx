export function Logo({ className = '', height = 34 }: { className?: string; height?: number }) {
  return (
    <picture>
      <source srcSet="/assets/images/electromate-logo-512.avif" type="image/avif" />
      <img
        className={className}
        src="/assets/images/electromate-logo-512.png"
        alt="Electromate"
        height={height}
        style={{ height, width: 'auto', display: 'block' }}
      />
    </picture>
  );
}
