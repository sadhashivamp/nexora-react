import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import RouteErrorPage from '@/pages/RouteErrorPage'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'
import RequirePermission from './RequirePermission'

// Each lazy page becomes its own JS chunk, downloaded only when first visited.
// The app shell is lazy too, so the login page doesn't download the sidebar, header, search...
const AppLayout = lazy(() => import('@/components/layout/AppLayout'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const CustomersPage = lazy(() => import('@/pages/CustomersPage'))
const CustomerDetailPage = lazy(() => import('@/pages/CustomerDetailPage'))
const ProductsPage = lazy(() => import('@/pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'))
const OrdersPage = lazy(() => import('@/pages/OrdersPage'))
const UsersPage = lazy(() => import('@/pages/UsersPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const UiKitPage = lazy(() => import('@/pages/UiKitPage'))
const ApiPlaygroundPage = lazy(() => import('@/pages/ApiPlaygroundPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

// `handle.crumb` feeds the Breadcrumbs component (it reads them with useMatches).
// Exported separately so tests can mount the same routes in a memory router.
export const routes = [
  {
    // Public-only branch: signed-in users are redirected away from here.
    element: <PublicOnlyRoute />,
    errorElement: <RouteErrorPage />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    // Protected branch: everything below needs a signed-in user.
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/',
        element: <AppLayout />, // layout route: renders the shell + <Outlet /> for children
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage />, handle: { crumb: 'Dashboard' } },
          {
            path: 'customers',
            handle: { crumb: 'Customers' },
            children: [
              { index: true, element: <CustomersPage /> },
              // dynamic segment: the crumb is computed from the URL parameter
              {
                path: ':id',
                element: <CustomerDetailPage />,
                handle: { crumb: (match) => `Customer #${match.params.id}` },
              },
            ],
          },
          {
            path: 'products',
            handle: { crumb: 'Products' },
            children: [
              { index: true, element: <ProductsPage /> },
              {
                path: ':id',
                element: <ProductDetailPage />,
                handle: { crumb: (match) => `Product #${match.params.id}` },
              },
            ],
          },
          { path: 'orders', element: <OrdersPage />, handle: { crumb: 'Orders' } },
          {
            // Admin only: other roles see the 403 page at this URL
            element: <RequirePermission permission="users:view" />,
            children: [{ path: 'users', element: <UsersPage />, handle: { crumb: 'Users' } }],
          },
          { path: 'settings', element: <SettingsPage />, handle: { crumb: 'Settings' } },
          { path: 'ui-kit', element: <UiKitPage />, handle: { crumb: 'UI kit' } },
          {
            path: 'api-playground',
            element: <ApiPlaygroundPage />,
            handle: { crumb: 'API playground' },
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]

// BASE_URL is Vite's `base` ('/' normally, '/nexora-react/' on GitHub Pages). The router must use the
// same prefix, or every route would miss on a sub-path deployment.
export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})
