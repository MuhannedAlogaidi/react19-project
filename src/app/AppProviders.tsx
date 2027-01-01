import { AuthProvider } from '@/features/auth/context/AuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { orderKeys } from '@/features/orders/queries';
import { sessionStore } from '@/lib/session';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';

/**
 * Orders belong to one account. When the account changes (sign out, a 401,
 * another user signs in), the cached orders are dropped.
 */
function useDropOrdersOnAccountChange(queryClient: QueryClient) {
  useEffect(() => {
    let userId = sessionStore.read()?.user.id ?? null;
    return sessionStore.subscribe((session) => {
      const next = session?.user.id ?? null;
      if (next !== userId) queryClient.removeQueries({ queryKey: orderKeys.all });
      userId = next;
    });
  }, [queryClient]);
}

export function AppProviders({
  queryClient,
  children,
}: {
  queryClient: QueryClient;
  children: ReactNode;
}) {
  useDropOrdersOnAccountChange(queryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
