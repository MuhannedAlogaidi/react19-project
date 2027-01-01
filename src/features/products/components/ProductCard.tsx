import { prefetch } from '@/app/prefetch';
import { PrefetchLink } from '@/components/PrefetchLink';
import { formatPrice } from '@/lib/format';
import { useQueryClient } from '@tanstack/react-query';
import type { Product } from '../schemas';
import { ProductArt } from './ProductArt';
import { StockBadge } from './StockBadge';

export function ProductCard({ product }: { product: Product }) {
  const queryClient = useQueryClient();
  return (
    <article className="card">
      <PrefetchLink
        to={`/products/${product.id}`}
        className="card__link"
        onIntent={() => prefetch.product(queryClient, product.id)}
      >
        <ProductArt name={product.name} color={product.color} />
        <h3 className="card__title">{product.name}</h3>
      </PrefetchLink>
      <p className="card__meta">
        <span className="price">{formatPrice(product.priceCents)}</span>
        <StockBadge stock={product.stock} />
      </p>
    </article>
  );
}
