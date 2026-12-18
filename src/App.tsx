import { useState } from 'react';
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

// Public Pages
import { HomePage } from '@/pages/public/HomePage';
import { ToursPage } from '@/pages/public/ToursPage';
import { TourDetailPage } from '@/pages/public/TourDetailPage';
import { ExperiencePage } from '@/pages/public/ExperiencePage';
import {
  AboutPage,
  BhutanGuidePage,
  ContactPage,
  FaqPage,
  JournalDetailPage,
  JournalPage,
  LegalPage,
} from '@/pages/public/SecondaryPages';
import { SharePortalPage } from '@/pages/public/SharePortalPage';

// Admin & Ops Pages
import { AdminForgotPasswordPage, AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminToursPage } from '@/pages/admin/AdminToursPage';
import { AdminOpsClientsPage } from '@/pages/admin/AdminOpsClientsPage';
import { AdminOpsClientFilePage } from '@/pages/admin/AdminOpsClientFilePage';
import { AdminOpsRostersPage } from '@/pages/admin/AdminOpsRostersPage';
import { AdminBookingsPage, AdminInquiriesPage } from '@/pages/admin/AdminBookingsInquiriesPage';
import {
  AdminBlogPage,
  AdminDocsPage,
  AdminHeroPage,
  AdminMediaPage,
  AdminSettingsPage,
} from '@/pages/admin/AdminCmsPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function PublicLayout({
  onOpenBespoke,
}: {
  onOpenBespoke: (tourId?: string, tourTitle?: string) => void;
}) {
  const { data } = useHomeData();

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
        <Outlet />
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
