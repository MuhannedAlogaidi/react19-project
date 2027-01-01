import { ProductCard } from '@/features/products/components/ProductCard';
import { productsQuery } from '@/features/products/queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

export function HomePage() {
  const { data } = useSuspenseQuery(productsQuery());
  const featured = data.products.filter((p) => p.stock > 0).slice(0, 4);
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <h1 id="home-title">Good tools for your desk and day</h1>
        <p>Lamps, notebooks, audio and bags, picked to last. Free delivery on every order.</p>
        <Link to="/products" className="button button--primary">
          Browse all products
        </Link>
      </section>
      <section aria-labelledby="featured-title">
        <h2 id="featured-title">Featured</h2>
        <div className="grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
