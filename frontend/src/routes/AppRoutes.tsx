import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { PublicLayout } from '../components/layout/PublicLayout'
import { LandingPage } from '../pages/public/LandingPage'
import { NotificationsPage } from '../components/notifications/NotificationInbox'
import { ProtectedRoute } from './ProtectedRoute'

const AdminAccountsPage = lazy(() => import('../pages/admin/AdminAccountsPage').then(module => ({ default: module.AdminAccountsPage })))
const ShopVerificationPage = lazy(() => import('../pages/admin/ShopVerificationPage').then(module => ({ default: module.ShopVerificationPage })))
const FarmerAIComingSoon = lazy(() => import('../pages/farmer/FarmerAIInsights').then(module => ({ default: module.FarmerAIComingSoon })))
const FarmerCrops = lazy(() => import('../pages/farmer/FarmerCrops'))
const FarmerDashboard = lazy(() => import('../pages/farmer/FarmerDashboard'))
const FarmerOrders = lazy(() => import('../pages/farmer/FarmerOrders'))
const FarmerProducts = lazy(() => import('../pages/farmer/FarmerProducts'))
const FarmerProfile = lazy(() => import('../pages/farmer/FarmerProfile'))
const AboutPage = lazy(() => import('../pages/public/AboutPage').then(module => ({ default: module.AboutPage })))
const ContactPage = lazy(() => import('../pages/public/ContactPage').then(module => ({ default: module.ContactPage })))
const FarmerRegistration = lazy(() => import('../pages/public/FarmerRegistration').then(module => ({ default: module.FarmerRegistration })))
const FeaturesPage = lazy(() => import('../pages/public/FeaturesPage').then(module => ({ default: module.FeaturesPage })))
const ForgotPasswordPage = lazy(() => import('../pages/public/ForgotPasswordPage').then(module => ({ default: module.ForgotPasswordPage })))
const HowItWorksPage = lazy(() => import('../pages/public/HowItWorksPage').then(module => ({ default: module.HowItWorksPage })))
const LoginPage = lazy(() => import('../pages/public/LoginPage').then(module => ({ default: module.LoginPage })))
const RegistrationPage = lazy(() => import('../pages/public/RegistrationPage').then(module => ({ default: module.RegistrationPage })))
const ShopRegistration = lazy(() => import('../pages/public/ShopRegistration').then(module => ({ default: module.ShopRegistration })))
const ShopOwnerProfile = lazy(() => import('../pages/shopowner/ShopOwnerProfile'))
const ProductCategoriesPage = lazy(() => import('../pages/admin/ProductCategoriesPage').then(module => ({ default: module.ProductCategoriesPage })))
const ProductDetailsPage = lazy(() => import('../pages/farmer/ProductDetailsPage').then(module => ({ default: module.ProductDetailsPage })))
const ProductManagementPage = lazy(() => import('../pages/shopowner/ProductManagementPage').then(module => ({ default: module.ProductManagementPage })))
const InventoryPage = lazy(() => import('../pages/shopowner/InventoryPage').then(module => ({ default: module.InventoryPage })))
const MyRequirementsPage = lazy(() => import('../pages/farmer/MyRequirementsPage').then(module => ({ default: module.MyRequirementsPage })))
const EnquiriesPage = lazy(() => import('../pages/transactions/EnquiriesPage').then(module => ({ default: module.EnquiriesPage })))
const OrderDetailsPage = lazy(() => import('../pages/transactions/OrderDetailsPage').then(module => ({ default: module.OrderDetailsPage })))
const InvoicesPage = lazy(() => import('../pages/transactions/OrdersPage').then(module => ({ default: module.InvoicesPage })))
const OrdersPage = lazy(() => import('../pages/transactions/OrdersPage').then(module => ({ default: module.OrdersPage })))
const SalesPage = lazy(() => import('../pages/transactions/OrdersPage').then(module => ({ default: module.SalesPage })))
const FarmerSettingsPage = lazy(() => import('../pages/preferences/PreferencesPages').then(module => ({ default: module.FarmerSettingsPage })))
const ShopSettingsPage = lazy(() => import('../pages/preferences/PreferencesPages').then(module => ({ default: module.ShopSettingsPage })))
const ShopOwnerDashboard = lazy(() => import('../pages/shopowner/ShopOwnerDashboard'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard').then(module => ({ default: module.AdminDashboard })))
const ShopAnalyticsPage = lazy(() => import('../pages/shopowner/ShopAnalyticsPage').then(module => ({ default: module.ShopAnalyticsPage })))
const PlatformAnalyticsPage = lazy(() => import('../pages/admin/PlatformAnalyticsPage').then(module => ({ default: module.PlatformAnalyticsPage })))
const SupportMessagesPage = lazy(() => import('../pages/admin/SupportMessagesPage').then(module => ({ default: module.SupportMessagesPage })))
const AdminSettingsPage = lazy(() => import('../pages/preferences/ChangePasswordPanel').then(module => ({ default: module.AdminSettingsPage })))

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/register/farmer" element={<FarmerRegistration />} />
        <Route path="/register/shop" element={<ShopRegistration />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route path="/farmer" element={<ProtectedRoute role="FARMER" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="profile" element={<FarmerProfile />} />
          <Route path="crops" element={<FarmerCrops />} />
          <Route path="crops/new" element={<FarmerCrops />} />
          <Route path="products" element={<FarmerProducts />} />
          <Route path="products/:id" element={<ProductDetailsPage />} />
          <Route path="requirements" element={<MyRequirementsPage />} />
          <Route path="orders" element={<FarmerOrders />} />
          <Route path="orders/:id" element={<OrderDetailsPage scope="farmer" />} />
          <Route path="ai-insights" element={<FarmerAIComingSoon />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<FarmerSettingsPage />} />
        </Route>
      </Route>

      <Route path="/shop" element={<ProtectedRoute role="SHOP_OWNER" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ShopOwnerDashboard />} />
          <Route path="profile" element={<ShopOwnerProfile />} />
          <Route path="products" element={<ProductManagementPage scope="shop" />} />
          <Route path="products/new" element={<ProductManagementPage scope="shop" />} />
          <Route path="inventory" element={<InventoryPage key="inventory" view="inventory" />} />
          <Route path="low-stock" element={<InventoryPage key="low-stock" view="low-stock" />} />
          <Route path="expiry" element={<InventoryPage key="expiry" view="expiry" />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="orders" element={<OrdersPage key="shop" scope="shop" />} />
          <Route path="orders/:id" element={<OrderDetailsPage scope="shop" />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="analytics" element={<ShopAnalyticsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<ShopSettingsPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
        </Route>
      </Route>

      <Route path="/admin/login" element={<Navigate to="/login?role=ADMIN" replace />} />
      <Route path="/admin" element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="farmers" element={<AdminAccountsPage key="farmers" directory="farmers" />} />
          <Route path="shops" element={<AdminAccountsPage key="shops" directory="shops" />} />
          <Route path="shop-verification" element={<ShopVerificationPage />} />
          <Route path="products" element={<ProductManagementPage scope="admin" />} />
          <Route path="categories" element={<ProductCategoriesPage />} />
          <Route path="orders" element={<OrdersPage key="admin" scope="admin" />} />
          <Route path="analytics" element={<PlatformAnalyticsPage />} />
          <Route path="support-messages" element={<SupportMessagesPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
