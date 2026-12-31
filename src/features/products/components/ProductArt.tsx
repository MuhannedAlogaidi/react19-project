/** A colour tile with the product's initials, standing in for photos in V1. */
export function ProductArt({
  name,
  color,
  size = 'md',
}: { name: string; color: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <div className={`art art--${size}`} style={{ background: color }} aria-hidden="true">
      <span>{initials}</span>
    </div>
  );
}
