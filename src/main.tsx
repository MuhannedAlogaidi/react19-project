import { AuthProvider } from '@/features/auth/context/AuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import '@/styles/base.css';

async function startMockApi() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false') {
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
}

async function start() {
  await startMockApi();
  const { router } = await import('@/app/router');
  const container = document.getElementById('root');
  if (!container) throw new Error('Missing #root element.');
  createRoot(container).render(
    <StrictMode>
      <AuthProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </AuthProvider>
    </StrictMode>,
  );
}

void start();
