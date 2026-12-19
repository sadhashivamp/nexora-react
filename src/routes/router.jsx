import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import RouteErrorPage from '@/pages/RouteErrorPage'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'
import RequirePermission from './RequirePermission'

// Each lazy page becomes its own JS chunk, downloaded only when first visited.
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

export const router = createBrowserRouter([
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
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'customers', element: <CustomersPage /> },
          { path: 'customers/:id', element: <CustomerDetailPage /> }, // dynamic segment
          { path: 'products', element: <ProductsPage /> },
          { path: 'products/:id', element: <ProductDetailPage /> },
          { path: 'orders', element: <OrdersPage /> },
          {
            // Admin only: other roles see the 403 page at this URL
            element: <RequirePermission permission="users:view" />,
            children: [{ path: 'users', element: <UsersPage /> }],
          },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'ui-kit', element: <UiKitPage /> },
          { path: 'api-playground', element: <ApiPlaygroundPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
