import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { RequireAuth } from '@/components/RequireAuth';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage';

import { DashboardPage } from '@/pages/DashboardPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { ContentStudioPage } from '@/pages/ContentStudioPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { CampaignsPage } from '@/pages/CampaignsPage';
import { MediaLibraryPage } from '@/pages/MediaLibraryPage';
import { BrandKnowledgePage } from '@/pages/BrandKnowledgePage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SocialAccountsPage } from '@/pages/SocialAccountsPage';
import { AiSettingsPage } from '@/pages/AiSettingsPage';
import { CompanySettingsPage } from '@/pages/CompanySettingsPage';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    element: <RequireAuth><AppLayout /></RequireAuth>,
    children: [
      { path: '/', element: <Navigate to="/dashboard" replace /> },
      { path: '/onboarding', element: <OnboardingPage /> },
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/assistant', element: <AssistantPage /> },
      { path: '/studio', element: <ContentStudioPage /> },
      { path: '/calendar', element: <CalendarPage /> },
      { path: '/campaigns', element: <CampaignsPage /> },
      { path: '/media', element: <MediaLibraryPage /> },
      { path: '/knowledge', element: <BrandKnowledgePage /> },
      { path: '/analytics', element: <AnalyticsPage /> },
      { path: '/social', element: <SocialAccountsPage /> },
      { path: '/ai-settings', element: <AiSettingsPage /> },
      { path: '/company', element: <CompanySettingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);