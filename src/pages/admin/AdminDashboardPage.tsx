import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Briefcase, Calendar, Download, Mail, TrendingUp, Users, Wallet } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface DashboardStats {
  totalTours: number;
  activeTours: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalInquiries: number;
  newInquiries: number;
  totalClients: number;
  totalRevenue: number;
  totalGuests: number;
  totalExpenses: number;
  netMarginPct: number;
  avgBookingValue: number;
  monthlySeries: Array<{ month: string; revenue: number; guests: number }>;
  upcomingArrivals: Array<{
    id: string;
    booking_number: string;
    client_id: string;
    client_name: string;
    number_of_travelers: number;
    travel_date: string;
    total_amount: number;
    status: string;
    tours?: { title?: string };
  }>;
}

export function AdminDashboardPage() {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => apiFetch<DashboardStats>('/api/admin/dashboard/stats'),
  });

  const series = stats?.monthlySeries || [];
  const maxRev = Math.max(...series.map((s) => s.revenue), 1);

  const exportCsv = () => {
    const rows = [
      ['Month', 'Gross Revenue (USD)', 'Guests'],
      ...series.map((s) => [s.month, String(s.revenue), String(s.guests)]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sacred-kingdom-annual-ledger-${new Date().getFullYear()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    { label: 'Annual Gross Revenue', value: formatCurrency(stats?.totalRevenue || 0), sub: `Avg ${formatCurrency(stats?.avgBookingValue || 0)} / booking`, icon: TrendingUp, to: '/admin/bookings' },
    { label: 'Total Guests (Pax)', value: `${stats?.totalGuests ?? 0} Guests`, sub: `${stats?.totalBookings ?? 0} Total Departures`, icon: Users, to: '/admin/operations' },
    { label: 'Operating Margin', value: `${stats?.netMarginPct ?? 0}%`, sub: `Expenses ${formatCurrency(stats?.totalExpenses || 0)}`, icon: Wallet, to: '/admin/operations/rosters?tab=expenses' },
    { label: 'Pending Approvals', value: String(stats?.pendingBookings ?? 0), sub: `${stats?.confirmedBookings ?? 0} Confirmed`, icon: Calendar, to: '/admin/bookings' },
    { label: 'Unread Inquiries', value: String(stats?.newInquiries ?? 0), sub: `${stats?.totalInquiries ?? 0} Total Concierge`, icon: Mail, to: '/admin/inquiries' },
    { label: 'Active Fleet & Rosters', value: `${stats?.activeTours ?? 0} Journeys`, sub: 'Guides · SUVs · Lodges', icon: Briefcase, to: '/admin/operations/rosters' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-[#C4A35A] uppercase">Executive Overview</p>
          <h1 className="mt-1 font-accent text-4xl text-[#F4F1EA]">Sacred Kingdom Command Center</h1>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/45 bg-[#121212] px-5 py-2.5 text-xs tracking-[0.16em] text-[#E8D5A3] uppercase transition hover:bg-[#C4A35A] hover:text-[#0A0A0A]"
        >
          <Download className="h-3.5 w-3.5" /> Export Annual Ledger (CSV)
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="group rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6 transition hover:border-[#C4A35A]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">{c.label}</span>
                <Icon className="h-4 w-4 text-[#C4A35A]" />
              </div>
              <p className="mt-3 font-accent text-3xl text-[#F4F1EA] group-hover:text-[#E8D5A3]">{c.value}</p>
              <p className="mt-1 text-xs text-[#C4B896]/75">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* 12-Month Gross Revenue & Guest Chart */}
      <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-accent text-2xl text-[#E8D5A3]">12-Month Gross Revenue & Guest Volume</h2>
            <p className="text-xs text-[#C4B896]">Hover any month to inspect gross bookings and pax count</p>
          </div>
          {hoveredMonth !== null && series[hoveredMonth] ? (
            <div className="rounded-xl border border-[#C4A35A]/40 bg-[#0A0A0A] px-4 py-2 text-xs">
              <span className="font-semibold text-[#E8D5A3]">{series[hoveredMonth].month}:</span>{' '}
              {formatCurrency(series[hoveredMonth].revenue)} · {series[hoveredMonth].guests} Guests
            </div>
          ) : null}
        </div>

        <div className="mt-8 grid h-52 grid-cols-12 items-end gap-2 sm:gap-3">
          {series.map((s, idx) => {
            const heightPct = Math.max(6, Math.round((s.revenue / maxRev) * 100));
            return (
              <div
                key={s.month}
                onMouseEnter={() => setHoveredMonth(idx)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      hoveredMonth === idx ? 'bg-[#E8D5A3]' : 'bg-gradient-to-t from-[#8A6D2F] to-[#C4A35A]'
                    }`}
                  />
                </div>
                <span className="text-[10px] tracking-wider text-[#C4B896] uppercase">{s.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Paro Arrivals & Dispatch */}
      <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-accent text-2xl text-[#E8D5A3]">Recent & Upcoming Paro Departures</h2>
          <Link to="/admin/bookings" className="text-xs tracking-[0.16em] text-[#C4A35A] uppercase hover:underline">
            All Bookings
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4A35A]/20 text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">
              <tr>
                <th className="py-3 pr-4">Ref</th>
                <th className="py-3 pr-4">Client / Group</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Pax</th>
                <th className="py-3 pr-4">Gross</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Ops File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(stats?.upcomingArrivals || []).map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-mono text-xs text-[#E8D5A3]">{b.booking_number}</td>
                  <td className="py-3 pr-4 font-medium">{b.client_name}</td>
                  <td className="py-3 pr-4 text-xs text-[#C4B896]">{b.travel_date || 'TBD'}</td>
                  <td className="py-3 pr-4">{b.number_of_travelers || 2}</td>
                  <td className="py-3 pr-4">{formatCurrency(b.total_amount)}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#C4A35A]/15 px-2.5 py-0.5 text-[11px] text-[#E8D5A3] capitalize">
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/admin/operations/clients/${b.client_id}`}
                      className="inline-flex items-center gap-1 text-xs text-[#C4A35A] hover:underline"
                    >
                      Open <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
