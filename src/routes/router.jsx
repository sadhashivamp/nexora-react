import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import RouteErrorPage from '@/pages/RouteErrorPage'

// Each lazy page becomes its own JS chunk, downloaded only when first visited.
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const CustomersPage = lazy(() => import('@/pages/CustomersPage'))
const ProductsPage = lazy(() => import('@/pages/ProductsPage'))
const OrdersPage = lazy(() => import('@/pages/OrdersPage'))
const UsersPage = lazy(() => import('@/pages/UsersPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const UiKitPage = lazy(() => import('@/pages/UiKitPage'))
const ApiPlaygroundPage = lazy(() => import('@/pages/ApiPlaygroundPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />, // layout route: renders the shell + <Outlet /> for children
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'ui-kit', element: <UiKitPage /> },
      { path: 'api-playground', element: <ApiPlaygroundPage /> },
      { path: '*', element: <NotFoundPage /> }, // any unknown URL, still inside the layout
    ],
  },
])
