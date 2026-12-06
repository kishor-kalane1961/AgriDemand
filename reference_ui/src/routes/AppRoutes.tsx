import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages
import { LandingPage } from '../pages/public/LandingPage';
import { AboutPage } from '../pages/public/AboutPage';
import { FeaturesPage } from '../pages/public/FeaturesPage';
import { HowItWorksPage } from '../pages/public/HowItWorksPage';
import { ContactPage } from '../pages/public/ContactPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterSelectPage } from '../pages/public/RegisterSelectPage';
import { FarmerRegisterPage } from '../pages/public/FarmerRegisterPage';
import { ShopRegisterPage } from '../pages/public/ShopRegisterPage';
import { ForgotPasswordPage } from '../pages/public/ForgotPasswordPage';

// Farmer Pages
import { FarmerDashboard } from '../pages/farmer/FarmerDashboard';
import { FarmerProfilePage } from '../pages/farmer/FarmerProfilePage';
import { MyCropsPage } from '../pages/farmer/MyCropsPage';
import { ProductSearchPage } from '../pages/farmer/ProductSearchPage';
import { ProductDetailsPage } from '../pages/farmer/ProductDetailsPage';
import { MyRequirementsPage } from '../pages/farmer/MyRequirementsPage';
import { FarmerOrdersPage } from '../pages/farmer/FarmerOrdersPage';
import { OrderTrackingPage } from '../pages/farmer/OrderTrackingPage';
import { FarmerAiInsightsPage } from '../pages/farmer/FarmerAiInsightsPage';
import { FarmerNotificationsPage } from '../pages/farmer/FarmerNotificationsPage';
import { FarmerSettingsPage } from '../pages/farmer/FarmerSettingsPage';

// Shop Pages
import { ShopDashboard } from '../pages/shop/ShopDashboard';
import { ShopProfilePage } from '../pages/shop/ShopProfilePage';
import { ProductManagementPage } from '../pages/shop/ProductManagementPage';
import { InventoryPage } from '../pages/shop/InventoryPage';
import { LowStockPage } from '../pages/shop/LowStockPage';
import { ExpiryTrackingPage } from '../pages/shop/ExpiryTrackingPage';
import { FarmerEnquiriesPage } from '../pages/shop/FarmerEnquiriesPage';
import { ShopOrdersPage } from '../pages/shop/ShopOrdersPage';
import { SalesPage } from '../pages/shop/SalesPage';
import { InvoicesPage } from '../pages/shop/InvoicesPage';
import { DemandForecastPage } from '../pages/shop/DemandForecastPage';
import { AiRecommendationsPage } from '../pages/shop/AiRecommendationsPage';
import { ShopAnalyticsPage } from '../pages/shop/ShopAnalyticsPage';
import { ShopNotificationsPage } from '../pages/shop/ShopNotificationsPage';
import { ShopSettingsPage } from '../pages/shop/ShopSettingsPage';

// Admin Pages
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { FarmerManagementPage } from '../pages/admin/FarmerManagementPage';
import { ShopManagementPage } from '../pages/admin/ShopManagementPage';
import { ShopVerificationPage } from '../pages/admin/ShopVerificationPage';
import { ProductCategoriesPage } from '../pages/admin/ProductCategoriesPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { PlatformAnalyticsPage } from '../pages/admin/PlatformAnalyticsPage';
import { DatasetsPage } from '../pages/admin/DatasetsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterSelectPage />} />
        <Route path="/register/farmer" element={<FarmerRegisterPage />} />
        <Route path="/register/shop" element={<ShopRegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* FARMER ROUTES */}
      <Route
        path="/farmer"
        element={
          <ProtectedRoute allowedRole="FARMER">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/farmer/dashboard" replace />} />
        <Route path="dashboard" element={<FarmerDashboard />} />
        <Route path="profile" element={<FarmerProfilePage />} />
        <Route path="crops" element={<MyCropsPage />} />
        <Route path="crops/new" element={<MyCropsPage />} />
        <Route path="products" element={<ProductSearchPage />} />
        <Route path="products/:id" element={<ProductDetailsPage />} />
        <Route path="requirements" element={<MyRequirementsPage />} />
        <Route path="orders" element={<FarmerOrdersPage />} />
        <Route path="orders/:id" element={<OrderTrackingPage />} />
        <Route path="ai-insights" element={<FarmerAiInsightsPage />} />
        <Route path="notifications" element={<FarmerNotificationsPage />} />
        <Route path="settings" element={<FarmerSettingsPage />} />
      </Route>

      {/* SHOP OWNER ROUTES */}
      <Route
        path="/shop"
        element={
          <ProtectedRoute allowedRole="SHOP_OWNER">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/shop/dashboard" replace />} />
        <Route path="dashboard" element={<ShopDashboard />} />
        <Route path="profile" element={<ShopProfilePage />} />
        <Route path="products" element={<ProductManagementPage />} />
        <Route path="products/new" element={<ProductManagementPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="low-stock" element={<LowStockPage />} />
        <Route path="expiry" element={<ExpiryTrackingPage />} />
        <Route path="enquiries" element={<FarmerEnquiriesPage />} />
        <Route path="orders" element={<ShopOrdersPage />} />
        <Route path="sales" element={<SalesPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="forecast" element={<DemandForecastPage />} />
        <Route path="ai-recommendations" element={<AiRecommendationsPage />} />
        <Route path="analytics" element={<ShopAnalyticsPage />} />
        <Route path="notifications" element={<ShopNotificationsPage />} />
        <Route path="settings" element={<ShopSettingsPage />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="farmers" element={<FarmerManagementPage />} />
        <Route path="shops" element={<ShopManagementPage />} />
        <Route path="shop-verification" element={<ShopVerificationPage />} />
        <Route path="products" element={<ProductManagementPage />} />
        <Route path="categories" element={<ProductCategoriesPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="analytics" element={<PlatformAnalyticsPage />} />
        <Route path="datasets" element={<DatasetsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Fallback to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
