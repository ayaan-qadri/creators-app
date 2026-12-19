import { Outlet, createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router';
import { useAuthStore } from '@/store/useAuthStore';
import { Toaster } from '@/components/ui/sonner';
import { AppShell } from '@/components/AppShell';
import { AuthScreen } from '@/screens/Auth/AuthScreen';
import { BookingsScreen } from '@/screens/Bookings/BookingsScreen';
import { AvailabilityScreen } from '@/screens/Availability/AvailabilityScreen';
import { PublicWebsiteScreen } from '@/screens/PublicWebsite/PublicWebsiteScreen';
import { DashboardScreen } from '@/screens/Dashboard/DashboardScreen';
import { BrandsScreen } from '@/screens/Brands/BrandsScreen';
import { WalletScreen } from '@/screens/Wallet/WalletScreen';
import { PlaceholderScreen } from '@/screens/Placeholder/PlaceholderScreen';

const rootRoute = createRootRoute({ component: () => <><Outlet /><Toaster theme="light" position="bottom-center" richColors /></> });
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  beforeLoad: () => {
    const { user, booted } = useAuthStore.getState();
    if (booted && (!user || !user.profileCompleted)) throw redirect({ to: '/auth' });
  },
  component: AppShell,
});

const r = (path: string, component: () => React.ReactNode, parent: any = appRoute) =>
  createRoute({ getParentRoute: () => parent, path, component });

const routeTree = rootRoute.addChildren([
  createRoute({
    getParentRoute: () => rootRoute, path: '/',
    beforeLoad: () => { throw redirect({ to: useAuthStore.getState().user?.profileCompleted ? '/bookings' : '/auth' }); },
  }),
  r('/auth', AuthScreen, rootRoute),
  r('/creators/$username', PublicWebsiteScreen, rootRoute),
  appRoute.addChildren([
    r('/home', DashboardScreen),
    r('/bookings', BookingsScreen),
    r('/availability', AvailabilityScreen),
    r('/brands', BrandsScreen),
    r('/wallet', WalletScreen),
    r('/messages', () => <PlaceholderScreen section="messages" />),
    r('/analytics', () => <PlaceholderScreen section="analytics" />),
    r('/dm', () => <PlaceholderScreen section="dm" />),
    r('/scheduling', () => <PlaceholderScreen section="scheduling" />),
    r('/learn', () => <PlaceholderScreen section="learn" />),
  ]),
]);

export const router = createRouter({ routeTree });
declare module '@tanstack/react-router' { interface Register { router: typeof router } }
