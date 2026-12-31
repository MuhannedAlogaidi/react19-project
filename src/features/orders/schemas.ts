import { z } from 'zod';

export const OrderSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  status: z.literal('placed'),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      priceCents: z.number().int().nonnegative(),
      quantity: z.number().int().positive(),
    }),
  ),
  shipping: z.object({
    fullName: z.string(),
    address: z.string(),
    city: z.string(),
    postalCode: z.string(),
  }),
  totalCents: z.number().int().nonnegative(),
});

export const OrderResponseSchema = z.object({ order: OrderSchema });
export const OrderListSchema = z.object({ orders: z.array(OrderSchema) });

export type Order = z.infer<typeof OrderSchema>;
export type Shipping = Order['shipping'];
