import { ProductCard } from '@/features/products/components/ProductCard';
import type { productsLoader } from '@/features/products/loaders';
import { productsQuery } from '@/features/products/queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Form, Link, useLoaderData, useNavigation } from 'react-router';

export function ProductsPage() {
  const { q, category } = useLoaderData<ReturnType<typeof productsLoader>>();
  const { data } = useSuspenseQuery(productsQuery({ q, category }));
  const { products, categories } = data;
  const navigation = useNavigation();
  const searching = navigation.location?.pathname === '/products';

  return (
    <section className="page" aria-labelledby="products-title">
      <h1 id="products-title">Products</h1>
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
        {products.length === 1 ? '1 product' : `${products.length} products`}
        {q ? ` for "${q}"` : ''}
        {category ? ` in ${category}` : ''}
      </p>
      {products.length === 0 ? (
        <div className="empty">
          <p>No products match your search.</p>
          <Link to="/products" className="button">
            Clear search
          </Link>
        </div>
      ) : (
        <div className="grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
