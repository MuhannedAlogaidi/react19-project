import { PRODUCTS } from '@/mocks/data';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { VirtualProductGrid, columnsFor } from './VirtualProductGrid';

const products = PRODUCTS.map((p) => ({ ...p }));

/** Gives jsdom a real-looking layout: a 1000px wide list and 320px tall rows. */
function fakeLayout() {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('vgrid__row') ? 320 : 0;
  });
}

function renderGrid(onNearEnd = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <VirtualProductGrid products={products} onNearEnd={onNearEnd} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return onNearEnd;
}

describe('VirtualProductGrid', () => {
  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  it('fits columns the same way as the CSS grid', () => {
    expect(columnsFor(0)).toBe(1);
    expect(columnsFor(419)).toBe(1);
    expect(columnsFor(420)).toBe(2);
    expect(columnsFor(1000)).toBe(4);
  });

  it('renders only the rows near the screen', () => {
    fakeLayout();
    const onNearEnd = renderGrid();
    const shown = screen.getAllByRole('article').length;
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(products.length / 4);
    expect(document.querySelector('.vgrid')).toHaveAttribute('data-columns', '4');
    expect(onNearEnd).not.toHaveBeenCalled();
  });

  it('asks for more when the last rows come into view', async () => {
    fakeLayout();
    const onNearEnd = renderGrid();
    await act(async () => {
      Object.defineProperty(window, 'scrollY', { value: 100_000, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(onNearEnd).toHaveBeenCalled();
    expect(screen.getByText(PRODUCTS.at(-1)?.name ?? '')).toBeInTheDocument();
  });
});
