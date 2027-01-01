import { useAuth } from '@/features/auth/context/AuthContext';
import { useCart } from '@/features/cart/CartContext';
import { CheckoutForm, type CheckoutFormHandle } from '@/features/orders/components/CheckoutForm';
import { useCreateOrder } from '@/features/orders/queries';
import type { Shipping } from '@/features/orders/schemas';
import { formatPrice } from '@/lib/format';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';

export function CheckoutPage() {
  const { state: auth } = useAuth();
  const { state, totalCents, dispatch } = useCart();
  const navigate = useNavigate();
  const formRef = useRef<CheckoutFormHandle>(null);
  const createOrder = useCreateOrder();

  useEffect(() => formRef.current?.focus(), []);

  if (state.lines.length === 0) {
    return (
      <section className="page empty" aria-labelledby="checkout-title">
        <h1 id="checkout-title">Checkout</h1>
        <p>Your cart is empty, so there is nothing to check out.</p>
        <Link to="/products" className="button button--primary">
          Browse products
        </Link>
      </section>
    );
  }

  async function placeOrder(shipping: Shipping) {
    const { order } = await createOrder.mutateAsync({
      items: state.lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      shipping,
    });
    dispatch({ type: 'clear' });
    navigate(`/orders/${order.id}?placed=1`, { replace: true });
  }

  return (
    <section className="page" aria-labelledby="checkout-title">
      <h1 id="checkout-title">Checkout</h1>
      <div className="checkout">
        <div>
          <h2>Delivery</h2>
          <CheckoutForm ref={formRef} defaultName={auth.user?.name ?? ''} onSubmit={placeOrder} />
        </div>
        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Order summary</h2>
          <ul className="summary__lines">
            {state.lines.map((l) => (
              <li key={l.productId}>
                <span>
                  {l.quantity} × {l.name}
                </span>
                <span>{formatPrice(l.priceCents * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary__total">
            <span>Total</span>
            <strong className="price">{formatPrice(totalCents)}</strong>
          </p>
          <Link to="/cart">Change cart</Link>
        </aside>
      </div>
    </section>
  );
}
