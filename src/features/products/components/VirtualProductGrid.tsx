import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Product } from '../schemas';
import { ProductCard } from './ProductCard';

const MIN_CARD = 200;
const GAP = 20;
const ROW_ESTIMATE = 320;

/** How many cards fit in a row, the same rule as the CSS grid (200px minimum). */
export function columnsFor(width: number) {
  return Math.max(1, Math.floor((width + GAP) / (MIN_CARD + GAP)));
}

function useColumns(ref: React.RefObject<HTMLElement | null>) {
  const [columns, setColumns] = useState(1);
  useLayoutEffect(() => {
    const update = () => setColumns(columnsFor(ref.current?.clientWidth ?? 0));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref]);
  return columns;
}

interface VirtualProductGridProps {
  products: Product[];
  /** Called when the last rows come into view and more can be loaded. */
  onNearEnd: () => void;
}

/**
 * Only the rows near the screen are in the page, so a list of thousands
 * stays fast. The page itself scrolls (no inner scroll box).
 */
export function VirtualProductGrid({ products, onNearEnd }: VirtualProductGridProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const columns = useColumns(listRef);
  const rowCount = Math.ceil(products.length / columns);
  const [scrollMargin, setScrollMargin] = useState(0);

  useLayoutEffect(() => {
    setScrollMargin(
      listRef.current ? listRef.current.getBoundingClientRect().top + window.scrollY : 0,
    );
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => ROW_ESTIMATE,
    overscan: 3,
    gap: GAP,
    scrollMargin,
  });
  const rows = virtualizer.getVirtualItems();
  const lastRow = rows.at(-1)?.index ?? -1;

  useEffect(() => {
    if (rowCount > 0 && lastRow >= rowCount - 2) onNearEnd();
  }, [lastRow, rowCount, onNearEnd]);

  return (
    <div
      ref={listRef}
      className="vgrid"
      style={{ height: virtualizer.getTotalSize() }}
      data-columns={columns}
    >
      {rows.map((row) => (
        <div
          key={row.key}
          ref={virtualizer.measureElement}
          data-index={row.index}
          className="vgrid__row"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
          }}
        >
          {products.slice(row.index * columns, (row.index + 1) * columns).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ))}
    </div>
  );
}
