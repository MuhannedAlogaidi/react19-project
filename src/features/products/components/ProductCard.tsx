import { formatPrice } from '@/lib/format';
import { Link } from 'react-router';
import type { Product } from '../schemas';
import { ProductArt } from './ProductArt';
import { StockBadge } from './StockBadge';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card">
      <Link to={`/products/${product.id}`} className="card__link">
        <ProductArt name={product.name} color={product.color} />
        <h3 className="card__title">{product.name}</h3>
      </Link>
      <p className="card__meta">
        <span className="price">{formatPrice(product.priceCents)}</span>
        <StockBadge stock={product.stock} />
      </p>
    </article>
  );
}
