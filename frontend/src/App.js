import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Layouts
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";

// Pages
import HomePage from "./pages/public/HomePage";
import ProductsPage from "./pages/public/ProductsPage";
import ClaimsInfoPage from "./pages/public/ClaimsInfoPage";
import ContactPage from "./pages/public/ContactPage";
import AboutPage from "./pages/public/AboutPage";
import ManagementPage from "./pages/public/ManagementPage";



import PaymentsPage from "./pages/dashboard/PaymentsPage";
import NotificationsPage from "./pages/dashboard/NotificationsPage";
import UsersPage from "./pages/dashboard/UsersPage";
import ClientsPage from "./pages/dashboard/ClientsPage";
import SalesPage from "./pages/dashboard/SalesPage";
import ReportsPage from "./pages/dashboard/ReportsPage";
import UserDetailPage from "./pages/dashboard/UserDetailPage";
import NewUserPage from "./pages/dashboard/NewUserPage";
import AdminCreatePolicyPage from "./pages/dashboard/AdminCreatePolicyPage";
import NewsletterManagementPage from "./pages/dashboard/NewsletterManagementPage";
import GenericPage from "./pages/public/GenericPage";
import ServiceCenterPage from "./pages/public/ServiceCenterPage";
import ProductPage from "./pages/public/ProductPage";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyRegistrationPage from "./pages/auth/VerifyRegistrationPage";
import DashboardHome from "./pages/dashboard/DashboardHome";
import PoliciesPage from "./pages/dashboard/Policies";
import PolicyDetailsPage from "./pages/dashboard/PolicyDetails";
import NewPolicyPage from "./pages/dashboard/NewPolicy";
import ClaimsPage from "./pages/dashboard/Claims";
import NewClaimPage from "./pages/dashboard/NewClaim";
import ClaimDetailsPage from "./pages/dashboard/ClaimDetails";
import SettingsPage from "./pages/dashboard/SettingsPage";
import RenewPolicyPage from "./pages/dashboard/RenewPolicy";
import RiskAssessmentPage from "./pages/dashboard/RiskAssessment";
import ClaimOfficerWorkQueue from "./pages/dashboard/ClaimOfficerWorkQueue";
import FinanceManagerDashboard from "./pages/dashboard/FinanceManagerDashboard";
import LedgerPage from "./pages/dashboard/LedgerPage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/claims-info" element={<ClaimsInfoPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-registration" element={<VerifyRegistrationPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/management" element={<ManagementPage />} />


            {/* Enterprise Routes */}
            {/* Dynamic Product Pages */}
            <Route path="/insurance/*" element={<ProductPage />} />
            <Route path="/business/*" element={<ProductPage />} />

            {/* Fallback for other generic pages */}
            <Route path="/company/*" element={<GenericPage />} />
            <Route path="/claims/*" element={<GenericPage />} />
            <Route path="/legal/*" element={<GenericPage />} />
            <Route path="/support/*" element={<GenericPage />} />
            <Route path="/faqs" element={<GenericPage />} />
            <Route path="/glossary" element={<GenericPage />} />
            <Route path="/privacy" element={<GenericPage />} />
            <Route path="/terms" element={<GenericPage />} />
            <Route path="/fraud" element={<GenericPage />} />
            <Route path="/licenses" element={<GenericPage />} />

            <Route path="/service" element={<ServiceCenterPage />} />
          </Route>

          {/* Protected Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="finance-hub" element={<FinanceManagerDashboard />} />
            <Route path="ledger" element={<LedgerPage />} />
            <Route path="policies" element={<PoliciesPage />} />
            <Route path="policies/new" element={<NewPolicyPage />} />
            <Route path="policies/renew/:id" element={<RenewPolicyPage />} />
            <Route path="policies/create" element={<AdminCreatePolicyPage />} />
            <Route path="policies/:id" element={<PolicyDetailsPage />} />
            <Route path="claims" element={<ClaimsPage />} />
            <Route path="claims/new" element={<NewClaimPage />} />
            <Route path="claims/:id" element={<ClaimDetailsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="documents" element={<ServiceCenterPage />} />

            {/* Admin/Agent Specific */}
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailPage />} />
            <Route path="users/new" element={<NewUserPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="sales" element={<SalesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="newsletter" element={<NewsletterManagementPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="risk-assessment" element={<RiskAssessmentPage />} />
            <Route path="work-queue" element={<ClaimOfficerWorkQueue />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </BrowserRouter>

    </AuthProvider>
  );
}

export default App;
