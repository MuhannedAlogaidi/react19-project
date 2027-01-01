import { productsApi } from './api';

describe('products API paging', () => {
  it('returns the first page with a total and the next page number', async () => {
    const page = await productsApi.list({}, { limit: 24 });
    expect(page.products).toHaveLength(24);
    expect(page.total).toBe(248);
    expect(page.page).toBe(1);
    expect(page.nextPage).toBe(2);
  });

  it('returns null as the next page on the last page', async () => {
    const page = await productsApi.list({ category: 'Audio' }, { page: 3, limit: 24 });
    expect(page.products).toHaveLength(62 - 48);
    expect(page.nextPage).toBeNull();
  });

  it('keeps paging values in range', async () => {
    const page = await productsApi.list({}, { page: 1, limit: 500 });
    expect(page.products).toHaveLength(100);
  });

  it('filters before paging', async () => {
    const page = await productsApi.list({ q: 'turntable' }, { limit: 24 });
    expect(page.total).toBe(10);
    expect(page.nextPage).toBeNull();
  });
});
