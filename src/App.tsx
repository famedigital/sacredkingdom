import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { CinematicPreloader } from '@/components/motion/CinematicPreloader';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { ConciergeCommandPalette } from '@/components/public/ConciergeCommandPalette';
import { BespokeDrawer } from '@/components/public/BespokeDrawer';
import { useHomeData } from '@/hooks/usePublicData';
import { apiFetch } from '@/lib/api';

// Critical home route loaded immediately; secondary & admin routes code-split for instant load
import { HomePage } from '@/pages/public/HomePage';

const ToursPage = lazy(() => import('@/pages/public/ToursPage').then((m) => ({ default: m.ToursPage })));
const TourDetailPage = lazy(() => import('@/pages/public/TourDetailPage').then((m) => ({ default: m.TourDetailPage })));
const ExperiencePage = lazy(() => import('@/pages/public/ExperiencePage').then((m) => ({ default: m.ExperiencePage })));
const AboutPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.AboutPage })));
const BhutanGuidePage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.BhutanGuidePage })));
const ContactPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.FaqPage })));
const JournalPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.JournalPage })));
const JournalDetailPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.JournalDetailPage })));
const LegalPage = lazy(() => import('@/pages/public/SecondaryPages').then((m) => ({ default: m.LegalPage })));
const SharePortalPage = lazy(() => import('@/pages/public/SharePortalPage').then((m) => ({ default: m.SharePortalPage })));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminForgotPasswordPage = lazy(() => import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminForgotPasswordPage })));
const AdminShell = lazy(() => import('@/components/admin/AdminShell').then((m) => ({ default: m.AdminShell })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminFinancePage = lazy(() => import('@/pages/admin/AdminFinancePage').then((m) => ({ default: m.AdminFinancePage })));
const AdminHomepageStudio = lazy(() => import('@/pages/admin/AdminHomepageStudio').then((m) => ({ default: m.AdminHomepageStudio })));
const AdminToursPage = lazy(() => import('@/pages/admin/AdminToursPage').then((m) => ({ default: m.AdminToursPage })));
const AdminOpsClientsPage = lazy(() => import('@/pages/admin/AdminOpsClientsPage').then((m) => ({ default: m.AdminOpsClientsPage })));
const AdminOpsClientFilePage = lazy(() => import('@/pages/admin/AdminOpsClientFilePage').then((m) => ({ default: m.AdminOpsClientFilePage })));
const AdminOpsRostersPage = lazy(() => import('@/pages/admin/AdminOpsRostersPage').then((m) => ({ default: m.AdminOpsRostersPage })));
const AdminBookingsPage = lazy(() => import('@/pages/admin/AdminBookingsInquiriesPage').then((m) => ({ default: m.AdminBookingsPage })));
const AdminInquiriesPage = lazy(() => import('@/pages/admin/AdminBookingsInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage })));
const AdminBlogPage = lazy(() => import('@/pages/admin/AdminCmsPages').then((m) => ({ default: m.AdminBlogPage })));
const AdminDocsPage = lazy(() => import('@/pages/admin/AdminCmsPages').then((m) => ({ default: m.AdminDocsPage })));
const AdminHeroPage = lazy(() => import('@/pages/admin/AdminCmsPages').then((m) => ({ default: m.AdminHeroPage })));
const AdminMediaPage = lazy(() => import('@/pages/admin/AdminCmsPages').then((m) => ({ default: m.AdminMediaPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminCmsPages').then((m) => ({ default: m.AdminSettingsPage })));

// Keep data hot in browser RAM for 30 minutes
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#0A0A0A]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C4A35A] border-t-transparent" />
    </div>
  );
}

function PublicLayout({
  onOpenBespoke,
}: {
  onOpenBespoke: (tourId?: string, tourTitle?: string) => void;
}) {
  const { data } = useHomeData();

  // Warm browser RAM with tours, journal & route chunks when idle
  useEffect(() => {
    const warm = () => {
      queryClient.prefetchQuery({
        queryKey: ['public', 'tours', 'all', ''],
        queryFn: () => apiFetch('/api/public/tours?'),
      });
      queryClient.prefetchQuery({
        queryKey: ['public', 'blog'],
        queryFn: () => apiFetch('/api/public/blog'),
      });
      void import('@/pages/public/ToursPage');
      void import('@/pages/public/ExperiencePage');
      void import('@/pages/public/SecondaryPages');
    };
    const timer = window.setTimeout(warm, 900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <SmoothScrollProvider>
      <CinematicPreloader />
      <ConciergeCommandPalette
        tours={data?.featuredTours || []}
        onOpenBespoke={() => onOpenBespoke()}
      />
      <PublicNavbar
        companyName={data?.brand?.name}
        onOpenBespoke={() => onOpenBespoke()}
      />
      <main className="min-h-screen">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <PublicFooter
        companyName={data?.brand?.name}
        email={data?.brand?.email}
        phone={data?.brand?.phone}
        address={data?.brand?.address}
      />
    </SmoothScrollProvider>
  );
}

export function App() {
  const [bespokeOpen, setBespokeOpen] = useState(false);
  const [bespokeOpts, setBespokeOpts] = useState<{
    id?: string;
    title?: string;
    travelers?: number;
    notes?: string;
  }>({});

  const openBespoke = (opts?: { id?: string; title?: string; travelers?: number; notes?: string }) => {
    setBespokeOpts(opts || {});
    setBespokeOpen(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Folio Routes */}
            <Route element={<PublicLayout onOpenBespoke={() => openBespoke()} />}>
              <Route path="/" element={<HomePage onOpenBespoke={(opts) => openBespoke(opts)} />} />
              <Route path="/tours" element={<ToursPage />} />
              <Route
                path="/tours/:slug"
                element={<TourDetailPage onOpenBespokeForTour={(opts) => openBespoke(opts)} />}
              />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/experience/:slug" element={<ExperiencePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/bhutan" element={<BhutanGuidePage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:slug" element={<JournalDetailPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy" element={<LegalPage title="Privacy Policy" />} />
              <Route path="/terms" element={<LegalPage title="Terms & Conditions" />} />
              <Route path="/policy" element={<LegalPage title="Booking & SDF Policy" />} />

              {/* Legacy Redirects */}
              <Route path="/blog" element={<Navigate to="/journal" replace />} />
              <Route path="/travel-info" element={<Navigate to="/bhutan" replace />} />
              <Route path="/trip" element={<Navigate to="/tours" replace />} />
            </Route>

            {/* Private Share Portals */}
            <Route path="/share/i/:token" element={<SharePortalPage mode="itinerary" />} />
            <Route path="/share/tour/:token" element={<SharePortalPage mode="tour" />} />

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />

            {/* Admin & Operations Command Center */}
            <Route path="/admin" element={<AdminShell />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="finance" element={<AdminFinancePage />} />
              <Route path="homepage" element={<AdminHomepageStudio />} />
              <Route path="docs" element={<AdminDocsPage />} />
              <Route path="hero" element={<AdminHeroPage />} />
              <Route path="tours" element={<AdminToursPage />} />
              <Route path="blog" element={<AdminBlogPage />} />
              <Route path="media" element={<AdminMediaPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="inquiries" element={<AdminInquiriesPage />} />
              <Route path="customers" element={<AdminOpsClientsPage />} />
              <Route path="operations" element={<AdminOpsClientsPage />} />
              <Route path="operations/rosters" element={<AdminOpsRostersPage />} />
              <Route path="operations/clients/:id" element={<AdminOpsClientFilePage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>

        <BespokeDrawer
          open={bespokeOpen}
          onClose={() => setBespokeOpen(false)}
          defaultTourId={bespokeOpts.id}
          defaultTourTitle={bespokeOpts.title}
          defaultTravelers={bespokeOpts.travelers}
          defaultNotes={bespokeOpts.notes}
        />
        <Toaster richColors position="bottom-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
