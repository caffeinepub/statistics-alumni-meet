import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import Layout from './components/Layout';
import RegisterPage from './pages/RegisterPage';
import TicketPage from './pages/TicketPage';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ScannerPage from './pages/ScannerPage';
import LiveAttendancePage from './pages/LiveAttendancePage';
import ResendTicketPage from './pages/ResendTicketPage';
import AnnouncementsAdminPage from './pages/AnnouncementsAdminPage';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from '@/components/ui/sonner';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: RegisterPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
});

const ticketRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ticket/$alumniId',
  component: TicketPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/dashboard',
  component: () => (
    <ProtectedRoute>
      <AdminDashboardPage />
    </ProtectedRoute>
  ),
});

const scannerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/scanner',
  component: () => (
    <ProtectedRoute>
      <ScannerPage />
    </ProtectedRoute>
  ),
});

const liveAttendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/live-attendance',
  component: LiveAttendancePage,
});

const resendTicketRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/resend-ticket',
  component: ResendTicketPage,
});

const announcementsAdminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/announcements',
  component: () => (
    <ProtectedRoute>
      <AnnouncementsAdminPage />
    </ProtectedRoute>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  registerRoute,
  ticketRoute,
  loginRoute,
  adminDashboardRoute,
  scannerRoute,
  liveAttendanceRoute,
  resendTicketRoute,
  announcementsAdminRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
