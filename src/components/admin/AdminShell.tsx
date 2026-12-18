import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Briefcase,
  Calendar,
  FileText,
  Image,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Settings,
  Users,
  BookOpen,
  ExternalLink,
  Home,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: 'pendingBookings' | 'newInquiries';
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Finance & P&L', to: '/admin/finance', icon: Wallet },
      { label: 'Docs & Manual', to: '/admin/docs', icon: BookOpen },
    ],
  },
  {
    title: 'Website Content',
    items: [
      { label: 'Hero Slides', to: '/admin/hero', icon: Images },
      { label: 'Homepage', to: '/admin/homepage', icon: Home },
      { label: 'Tours Studio', to: '/admin/tours', icon: MapPin },
      { label: 'Journal / Blog', to: '/admin/blog', icon: FileText },
      { label: 'Media Library', to: '/admin/media', icon: Image },
    ],
  },
  {
    title: 'Customers',
    items: [
      { label: 'Bookings', to: '/admin/bookings', icon: Calendar, badge: 'pendingBookings' as const },
      { label: 'Inquiries', to: '/admin/inquiries', icon: Mail, badge: 'newInquiries' as const },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Clients', to: '/admin/operations', icon: Users },
      { label: 'Rosters', to: '/admin/operations/rosters', icon: Briefcase },
    ],
  },
  {
    title: 'System',
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings }],
  },
];

export function AdminShell({ children }: { children?: ReactNode }) {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const { data: alerts } = useQuery({
    queryKey: ['admin', 'alerts'],
    queryFn: () => apiFetch<{ pendingBookings: number; newInquiries: number }>('/api/admin/alerts'),
    enabled: isAuthenticated,
    refetchInterval: 60_000,
  });

  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);

  if (isLoading) {
    return (
      <div className="wash-obsidian flex min-h-screen items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C4A35A] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-[#F4F1EA]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#C4A35A]/20 bg-[#0E0E0E] p-4 lg:flex">
        <div className="flex items-center gap-3 px-2 py-3">
          <img src="/brand/logo-3d-quiet-luxury.png" alt="SKT" className="h-8 w-auto" />
          <div>
            <p className="font-accent text-lg text-[#E8D5A3]">Sacred Kingdom</p>
            <p className="text-[10px] tracking-[0.2em] text-[#C4A35A]/75 uppercase">2027 Atelier</p>
          </div>
        </div>

        <nav className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="px-2 text-[10px] font-medium tracking-[0.2em] text-[#C4B896]/60 uppercase">
                {section.title}
              </p>
              <div className="mt-1.5 space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to || (item.to !== '/admin/dashboard' && location.pathname.startsWith(item.to + '/'));
                  const badgeCount = item.badge && alerts ? alerts[item.badge] : 0;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-3 py-2 text-sm transition',
                        active
                          ? 'border border-[#C4A35A]/40 bg-[#C4A35A]/15 text-[#E8D5A3]'
                          : 'text-[#C4B896] hover:bg-white/5 hover:text-[#F4F1EA]'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[#C4A35A]" />
                        {item.label}
                      </span>
                      {badgeCount > 0 ? (
                        <span className="rounded-full bg-[#C4A35A] px-2 py-0.5 text-[10px] font-bold text-[#0A0A0A]">
                          {badgeCount}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-4 space-y-2 border-t border-[#C4A35A]/20 pt-4">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#C4B896] hover:bg-white/5 hover:text-[#E8D5A3]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Public Site
          </Link>
          <div className="flex items-center justify-between px-3 py-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#F4F1EA]">{user?.name}</p>
              <p className="truncate text-[10px] text-[#C4B896]/70">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/admin/login');
              }}
              title="Sign out"
              className="rounded-lg p-1.5 text-[#C4B896] hover:bg-white/5 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-10">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
