import { prefetch } from '@/app/prefetch';
import { PrefetchLink } from '@/components/PrefetchLink';
import {
  useCartActions,
  useCartCount,
  useCartLines,
  useCartTotal,
} from '@/features/cart/cartStore';
import { ProductArt } from '@/features/products/components/ProductArt';
import { formatPrice } from '@/lib/format';
import { Link } from 'react-router';

export function CartPage() {
  const lines = useCartLines();
  const totalCents = useCartTotal();
  const count = useCartCount();
  const { setQuantity, remove, clear } = useCartActions();

  if (lines.length === 0) {
    return (
      <section className="page empty" aria-labelledby="cart-title">
        <h1 id="cart-title">Your cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/products" className="button button--primary">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section className="page" aria-labelledby="cart-title">
      <h1 id="cart-title">Your cart</h1>
      <ul className="lines">
        {lines.map((line) => (
          <li key={line.productId} className="line">
            <ProductArt name={line.name} color={line.color} size="sm" />
            <div className="line__info">
              <Link to={`/products/${line.productId}`}>{line.name}</Link>
              <span className="hint">{formatPrice(line.priceCents)} each</span>
            </div>
            <label className="sr-only" htmlFor={`qty-${line.productId}`}>
              Quantity of {line.name}
            </label>
            <select
              id={`qty-${line.productId}`}
              className="field__input field__input--short"
              value={line.quantity}
              onChange={(e) => setQuantity(line.productId, Number(e.target.value))}
            >
              {Array.from({ length: Math.min(line.stock, 10) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="price">{formatPrice(line.priceCents * line.quantity)}</span>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => remove(line.productId)}
              aria-label={`Remove ${line.name}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="summary">
        <p>
          {count === 1 ? '1 item' : `${count} items`} · Total{' '}
          <strong className="price">{formatPrice(totalCents)}</strong>
        </p>
        <div className="form__row">
          <button type="button" className="button button--quiet" onClick={clear}>
            Empty cart
          </button>
          <PrefetchLink
            to="/checkout"
            className="button button--primary"
            onIntent={prefetch.checkout}
          >
            Checkout
          </PrefetchLink>
        </div>
      </div>
    </section>
  );
}
