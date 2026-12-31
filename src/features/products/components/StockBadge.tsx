export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <span className="badge badge--out">Sold out</span>;
  if (stock <= 5) return <span className="badge badge--low">Only {stock} left</span>;
  return <span className="badge">In stock</span>;
}
