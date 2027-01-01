import { useCart } from '@/features/cart/CartContext';
import { ProductArt } from '@/features/products/components/ProductArt';
import { StockBadge } from '@/features/products/components/StockBadge';
import type { productLoader } from '@/features/products/loaders';
import { productQuery } from '@/features/products/queries';
import { formatPrice } from '@/lib/format';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';

export function ProductPage() {
  const { productId } = useLoaderData<ReturnType<typeof productLoader>>();
  const { product } = useSuspenseQuery(productQuery(productId)).data;
  const { state, dispatch } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const inCart = state.lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const available = product.stock - inCart;

  function addToCart() {
    dispatch({
      type: 'add',
      quantity,
      line: {
        productId: product.id,
        name: product.name,
        priceCents: product.priceCents,
        color: product.color,
        stock: product.stock,
      },
    });
    setAdded(true);
    setQuantity(1);
  }

  return (
    <article className="page product" aria-labelledby="product-title">
      <p className="crumbs">
        <Link to="/products">Products</Link> / {product.category}
      </p>
      <div className="product__layout">
        <ProductArt name={product.name} color={product.color} size="lg" />
        <div className="product__info">
          <h1 id="product-title">{product.name}</h1>
          <p className="price price--lg">{formatPrice(product.priceCents)}</p>
          <StockBadge stock={product.stock} />
          <p>{product.description}</p>
          {available > 0 ? (
            <div className="form__row">
              <label htmlFor="qty">Quantity</label>
              <select
                id="qty"
                className="field__input field__input--short"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              >
                {Array.from({ length: Math.min(available, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <button type="button" className="button button--primary" onClick={addToCart}>
                Add to cart
              </button>
            </div>
          ) : (
            <p className="hint">
              {product.stock === 0
                ? 'This item is sold out.'
                : 'You have all the stock in your cart.'}
            </p>
          )}
          {added ? (
            <output className="form__ok">
              Added to your cart. <Link to="/cart">View cart</Link>
            </output>
          ) : null}
        </div>
      </div>
    </article>
  );
}
