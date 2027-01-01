import { ListSkeleton } from '@/components/Skeletons';
import { ordersQuery } from '@/features/orders/queries';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Link } from 'react-router';

export function OrdersPage() {
  return (
    <section className="page" aria-labelledby="orders-title">
      <h1 id="orders-title">Your orders</h1>
      <Suspense fallback={<ListSkeleton />}>
        <OrderList />
      </Suspense>
    </section>
  );
}

function OrderList() {
  const { orders } = useSuspenseQuery(ordersQuery()).data;
  return orders.length === 0 ? (
    <div className="empty">
      <p>You have not placed any orders yet.</p>
      <Link to="/products" className="button button--primary">
        Start shopping
      </Link>
    </div>
  ) : (
    <ul className="lines">
      {orders.map((order) => (
        <li key={order.id} className="line">
          <div className="line__info">
            <Link to={`/orders/${order.id}`}>Order {order.id}</Link>
            <span className="hint">{formatDateTime(order.createdAt)}</span>
          </div>
          <span className="hint">{order.items.reduce((n, i) => n + i.quantity, 0)} items</span>
          <span className="price">{formatPrice(order.totalCents)}</span>
        </li>
      ))}
    </ul>
  );
}
