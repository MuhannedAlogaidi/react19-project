import type { orderLoader } from '@/features/orders/loaders';
import { orderQuery } from '@/features/orders/queries';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, useLoaderData, useSearchParams } from 'react-router';

export function OrderPage() {
  const { orderId } = useLoaderData<ReturnType<typeof orderLoader>>();
  const { order } = useSuspenseQuery(orderQuery(orderId)).data;
  const [params] = useSearchParams();
  const justPlaced = params.get('placed') === '1';

  return (
    <section className="page" aria-labelledby="order-title">
      {justPlaced ? (
        <output className="notice">
          Thank you. Your order is placed and will be paid on delivery.
        </output>
      ) : null}
      <p className="crumbs">
        <Link to="/orders">Your orders</Link>
      </p>
      <h1 id="order-title">Order {order.id}</h1>
      <p className="hint">Placed {formatDateTime(order.createdAt)}</p>
      <ul className="summary__lines">
        {order.items.map((item) => (
          <li key={item.productId}>
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{formatPrice(item.priceCents * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="summary__total">
        <span>Total</span>
        <strong className="price">{formatPrice(order.totalCents)}</strong>
      </p>
      <h2>Delivery to</h2>
      <address>
        {order.shipping.fullName}
        <br />
        {order.shipping.address}
        <br />
        {order.shipping.city} {order.shipping.postalCode}
      </address>
    </section>
  );
}
