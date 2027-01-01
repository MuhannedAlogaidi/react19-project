import { CardGridSkeleton } from '@/components/Skeletons';
import { ProductCard } from '@/features/products/components/ProductCard';
import { featuredQuery } from '@/features/products/queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Link } from 'react-router';

function Featured() {
  const { data: featured } = useSuspenseQuery(featuredQuery());
  return (
    <div className="grid">
      {featured.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function HomePage() {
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
        <Suspense fallback={<CardGridSkeleton count={4} />}>
          <Featured />
        </Suspense>
      </section>
    </>
  );
}
