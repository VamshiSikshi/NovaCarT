import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

import AppLayout from '../components/layout/AppLayout'
import AdminLayout from '../components/admin/AdminLayout'

import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'

import HomePage from '../pages/HomePage'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'
import ProfilePage from '../pages/profile/ProfilePage'

import ProductsPage from '../pages/products/ProductsPage'
import ProductDetailsPage from '../pages/products/ProductDetailsPage'

import CartPage from '../pages/cart/CartPage'
import CheckoutPage from '../pages/checkout/CheckoutPage'
import OrdersPage from '../pages/orders/OrdersPage'
import OrderDetailsPage from '../pages/orders/OrderDetailsPage'
import SettingsPage from '../pages/settings/SettingsPage'

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const AdminProductsPage = lazy(() => import('../pages/admin/products/AdminProductsPage'))
const AdminCategoriesPage = lazy(() => import('../pages/admin/categories/AdminCategoriesPage'))
const AdminOrdersPage = lazy(() => import('../pages/admin/orders/AdminOrdersPage'))
const AdminOrderDetailsPage = lazy(() => import('../pages/admin/orders/AdminOrderDetailsPage'))
const AdminPaymentsPage = lazy(() => import('../pages/admin/payments/AdminPaymentsPage'))
const AdminPaymentDetailsPage = lazy(() => import('../pages/admin/payments/AdminPaymentDetailsPage'))
const AdminUsersPage = lazy(() => import('../pages/admin/users/AdminUsersPage'))

function RouteFallback() {
  const { pathname } = useLocation()
  const isAdminRoute = pathname.startsWith('/admin')

  if (isAdminRoute) {
    return (
      <div className="admin-state">
        <div className="admin-spinner" />
        <p>Loading admin workspace...</p>
      </div>
    )
  }

  return (
    <div className="catalog-state">
      <div className="loading-spinner" />
      <p>Loading workspace...</p>
    </div>
  )
}

function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Customer Application */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:productId" element={<ProductDetailsPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Admin Application */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/:orderId" element={<AdminOrderDetailsPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/admin/payments/:id" element={<AdminPaymentDetailsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default AppRouter