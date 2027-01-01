/**
 * Every page is its own chunk, loaded the first time it is needed (or
 * earlier, when a link to it is hovered or focused). Calling a loader twice
 * is free: the browser keeps the module after the first import.
 */
export const pages = {
  home: () => import('@/pages/HomePage').then((m) => m.HomePage),
  products: () => import('@/pages/ProductsPage').then((m) => m.ProductsPage),
  product: () => import('@/pages/ProductPage').then((m) => m.ProductPage),
  cart: () => import('@/pages/CartPage').then((m) => m.CartPage),
  login: () => import('@/pages/LoginPage').then((m) => m.LoginPage),
  register: () => import('@/pages/RegisterPage').then((m) => m.RegisterPage),
  checkout: () => import('@/pages/CheckoutPage').then((m) => m.CheckoutPage),
  orders: () => import('@/pages/OrdersPage').then((m) => m.OrdersPage),
  order: () => import('@/pages/OrderPage').then((m) => m.OrderPage),
  account: () => import('@/pages/AccountPage').then((m) => m.AccountPage),
  notFound: () => import('@/pages/NotFoundPage').then((m) => m.NotFoundPage),
};
