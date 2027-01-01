import { CardGridSkeleton } from '@/components/Skeletons';
import { VirtualProductGrid } from '@/features/products/components/VirtualProductGrid';
import type { productsLoader } from '@/features/products/loaders';
import { productsQuery } from '@/features/products/queries';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { Suspense, useCallback } from 'react';
import { Form, Link, useLoaderData, useNavigation } from 'react-router';

export function ProductsPage() {
  const { q, category } = useLoaderData<ReturnType<typeof productsLoader>>();
  return (
    <section className="page" aria-labelledby="products-title">
      <h1 id="products-title">Products</h1>
      <Suspense fallback={<CardGridSkeleton />}>
        <Catalogue q={q} category={category} />
      </Suspense>
    </section>
  );
}

function Catalogue({ q, category }: { q: string; category: string }) {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(
    productsQuery({ q, category }),
  );
  const navigation = useNavigation();
  const searching = navigation.location?.pathname === '/products';

  const first = data.pages[0];
  const total = first?.total ?? 0;
  const categories = first?.categories ?? [];
  const products = data.pages.flatMap((page) => page.products);

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      <Form method="get" aria-label="Search products" className="filters" key={`${q}|${category}`}>
        <label className="sr-only" htmlFor="search">
          Search products
        </label>
        <input
          id="search"
          name="q"
          type="search"
          placeholder="Search products"
          defaultValue={q}
          className="field__input"
        />
        <label className="sr-only" htmlFor="category">
          Category
        </label>
        <select id="category" name="category" defaultValue={category} className="field__input">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="submit" className="button">
          {searching ? 'Searching…' : 'Search'}
        </button>
      </Form>
      <p className="hint" aria-live="polite">
        {total === 1 ? '1 product' : `${total} products`}
        {q ? ` for "${q}"` : ''}
        {category ? ` in ${category}` : ''}
        {products.length < total ? `, showing ${products.length}` : ''}
      </p>
      {total === 0 ? (
        <div className="empty">
          <p>No products match your search.</p>
          <Link to="/products" className="button">
            Clear search
          </Link>
        </div>
      ) : (
        <>
          <VirtualProductGrid products={products} onNearEnd={loadMore} />
          {hasNextPage ? (
            <p className="more">
              <button
                type="button"
                className="button"
                onClick={loadMore}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Loading more…' : 'Load more'}
              </button>
            </p>
          ) : null}
        </>
      )}
    </>
  );
}
