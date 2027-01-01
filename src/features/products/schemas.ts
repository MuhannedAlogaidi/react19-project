import { z } from 'zod';

export const ProductSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  priceCents: z.number().int().nonnegative(),
  description: z.string(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  stock: z.number().int().nonnegative(),
});

/** One page of the catalogue. `nextPage` is null on the last page. */
export const ProductListSchema = z.object({
  products: z.array(ProductSchema),
  categories: z.array(z.string()),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  nextPage: z.number().int().positive().nullable(),
});

export type ProductPage = z.infer<typeof ProductListSchema>;

export const ProductResponseSchema = z.object({ product: ProductSchema });

export type Product = z.infer<typeof ProductSchema>;
