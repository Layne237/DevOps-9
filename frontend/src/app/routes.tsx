import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { LoginPage, OnboardingPage, OtpPage, SignUpPage } from '../features/auth/pages';
import { AdminDashboardPage, AdminModerationPage, AdminUsersPage } from '../features/admin/pages';
import {
  AddProductPage,
  MarketplacePage,
  MyListingsPage,
  ProductDetailPage,
  SearchPage,
} from '../features/catalog/pages';
import { ReviewDraftsPage, ScanNotebookPage } from '../features/ocr/pages';
import { UssdDemoPage } from '../features/ussd/pages';
import { MyOrdersPage, OrderConfirmationPage, PlaceOrderPage } from '../features/orders/pages';
import { SellerDashboardPage } from '../features/seller/pages';
import { NotificationsPage } from '../features/notifications/pages';
import { HelpPage } from '../features/support/pages';

// Route table — one line per Stitch screen. Owners: see docs/design/SCREENS.md
export const routes = [
  // SONG — auth (no bottom nav)
  { path: '/welcome', element: <OnboardingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignUpPage /> },
  { path: '/verify-otp', element: <OtpPage /> },
  // SONG — admin portal (desktop)
  { path: '/admin', element: <AdminDashboardPage /> },
  { path: '/admin/users', element: <AdminUsersPage /> },
  { path: '/admin/moderation', element: <AdminModerationPage /> },
  // Mobile app with bottom navigation (shell owned by KEGNE)
  {
    path: '/',
    element: <AppLayout />,
    children: [
      // ATANGA — catalog, OCR, USSD
      { index: true, element: <MarketplacePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'sell/new', element: <AddProductPage /> },
      { path: 'sell/listings', element: <MyListingsPage /> },
      { path: 'sell/scan', element: <ScanNotebookPage /> },
      { path: 'sell/scan/review', element: <ReviewDraftsPage /> },
      { path: 'ussd-demo', element: <UssdDemoPage /> },
      // KEGNE — orders, seller dashboard, notifications, support
      { path: 'orders', element: <MyOrdersPage /> },
      { path: 'orders/new/:productId', element: <PlaceOrderPage /> },
      { path: 'orders/:id/confirmation', element: <OrderConfirmationPage /> },
      { path: 'sell/dashboard', element: <SellerDashboardPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'help', element: <HelpPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
