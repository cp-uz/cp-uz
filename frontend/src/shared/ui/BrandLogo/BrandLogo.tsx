import { Link } from 'react-router';

export function BrandLogoImage({ alt }: { alt: string }) {
  return (
    <img
      className="brand__image"
      src="/assets/brand/cpuz-logo-96.webp"
      width={40}
      height={40}
      alt={alt}
      aria-hidden={alt ? undefined : true}
    />
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="brand" to="/">
      <BrandLogoImage alt="" />
      {!compact && <span className="brand__word">cp uz;</span>}
    </Link>
  );
}
