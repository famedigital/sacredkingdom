import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Download, FileText, TrendingUp, Wallet } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface FinanceSummary {
  totalGross: number;
  totalCollected: number;
  accountsReceivable: number;
  totalExpenses: number;
  netProfit: number;
  netMarginPct: number;
  expenseByCategory: Record<string, number>;
  bookingLedgers: Array<{
    id: string;
    booking_number: string;
    client_id: string;
    client_name: string;
    travel_date: string;
    travelers: number;
    status: string;
    gross: number;
    paid: number;
    balance: number;
    expenses: number;
    marginPct: number;
  }>;
}

export function AdminFinancePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'finance'],
    queryFn: () => apiFetch<FinanceSummary>('/api/admin/finance/summary'),
  });

  const exportCsv = () => {
    const ledgers = data?.bookingLedgers || [];
    const rows = [
      ['Ref', 'Client', 'Date', 'Pax', 'Status', 'Gross USD', 'Paid USD', 'Balance Due USD', 'Expenses USD', 'Margin %'],
      ...ledgers.map((l) => [l.booking_number, `"${l.client_name}"`, l.travel_date || '', l.travelers, l.status, l.gross, l.paid, l.balance, l.expenses, `${l.marginPct}%`]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sacred-kingdom-pl-ledger-${new Date().getFullYear()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdfStatement = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('SACRED KINGDOM TRAVEL — EXECUTIVE P&L STATEMENT', 16, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 16, 30);
    doc.line(16, 35, 194, 35);
    doc.text(`Gross Tariff Revenue: ${formatCurrency(data.totalGross)}`, 16, 48);
    doc.text(`Cash Collected: ${formatCurrency(data.totalCollected)}`, 16, 56);
    doc.text(`Accounts Receivable: ${formatCurrency(data.accountsReceivable)}`, 16, 64);
    doc.text(`Operating Expenses: ${formatCurrency(data.totalExpenses)}`, 16, 72);
    doc.setFontSize(13);
    doc.text(`Net Operating Profit: ${formatCurrency(data.netProfit)} (${data.netMarginPct}%)`, 16, 86);
    doc.save('sacred-kingdom-financial-statement.pdf');
    toast.success('Executive P&L Statement PDF downloaded');
  };

  if (isLoading) return <p className="text-sm text-[#C4B896]">Loading financial ledger...</p>;

  const categories = Object.entries(data?.expenseByCategory || {});
  const maxCat = Math.max(...categories.map(([, v]) => v), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-[#C4A35A] uppercase">CFO & Treasury Suite</p>
          <h1 className="mt-1 font-accent text-4xl text-[#F4F1EA]">Financials, P&amp;L &amp; Receivables</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full border border-[#C4A35A]/45 px-4 py-2 text-xs text-[#E8D5A3] uppercase hover:bg-[#C4A35A]/15">
            <Download className="h-3.5 w-3.5" /> Export P&amp;L CSV
          </button>
          <button type="button" onClick={downloadPdfStatement} className="inline-flex items-center gap-2 rounded-full bg-[#C4A35A] px-5 py-2 text-xs font-semibold text-[#0A0A0A] uppercase hover:bg-[#E8D5A3]">
            <FileText className="h-3.5 w-3.5" /> Executive PDF
          </button>
        </div>
      </div>

      {/* P&L KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-[#C4A35A]/30 bg-[#121212] p-5">
          <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Gross Revenue</p>
          <p className="mt-2 font-accent text-3xl text-[#F4F1EA]">{formatCurrency(data?.totalGross)}</p>
        </div>
        <div className="rounded-2xl border border-[#C4A35A]/30 bg-[#121212] p-5">
          <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Cash Collected</p>
          <p className="mt-2 font-accent text-3xl text-emerald-300">{formatCurrency(data?.totalCollected)}</p>
        </div>
        <div className="rounded-2xl border border-[#C4A35A]/30 bg-[#121212] p-5">
          <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Accounts Receivable</p>
          <p className="mt-2 font-accent text-3xl text-amber-300">{formatCurrency(data?.accountsReceivable)}</p>
        </div>
        <div className="rounded-2xl border border-[#C4A35A]/30 bg-[#121212] p-5">
          <p className="text-[10px] tracking-[0.16em] text-[#C4B896] uppercase">Operating Expenses</p>
          <p className="mt-2 font-accent text-3xl text-[#F4F1EA]">{formatCurrency(data?.totalExpenses)}</p>
        </div>
        <div className="rounded-2xl border border-[#C4A35A]/45 bg-[#121212] p-5">
          <p className="flex items-center justify-between text-[10px] tracking-[0.16em] text-[#C4A35A] uppercase">
            <span>Net Profit</span>
            <TrendingUp className="h-3.5 w-3.5" />
          </p>
          <p className="mt-2 font-accent text-3xl text-[#E8D5A3]">{formatCurrency(data?.netProfit)}</p>
          <p className="text-xs text-[#C4B896]">{data?.netMarginPct ?? 0}% Margin</p>
        </div>
      </div>

      {/* Expense Breakdown */}
      <div className="rounded-2xl border border-[#C4A35A]/25 bg-[#121212] p-6">
        <h2 className="flex items-center gap-2 font-accent text-2xl text-[#E8D5A3]">
          <Wallet className="h-5 w-5 text-[#C4A35A]" /> Expense Allocation by Department
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.length === 0 ? (
            <p className="text-xs text-[#C4B896]">No recorded expenses yet.</p>
          ) : (
            categories.map(([cat, amount]) => (
              <div key={cat} className="space-y-1.5">
                <div className="flex justify-between text-xs uppercase">
                  <span className="text-[#C4B896]">{cat === 'misc' ? 'SDF, Visas & Permits' : cat}</span>
                  <span className="font-medium text-[#F4F1EA]">{formatCurrency(amount)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div style={{ width: `${Math.round((amount / maxCat) * 100)}%` }} className="h-full rounded-full bg-[#C4A35A]" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Per-Departure Ledger */}
      <div className="overflow-x-auto rounded-2xl border border-[#C4A35A]/25 bg-[#121212]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#C4A35A]/20 text-[11px] tracking-[0.16em] text-[#C4A35A] uppercase">
            <tr>
              <th className="p-4">Ref</th>
              <th className="p-4">Client / Group</th>
              <th className="p-4">Gross</th>
              <th className="p-4">Collected</th>
              <th className="p-4">Balance Due</th>
              <th className="p-4">Expenses</th>
              <th className="p-4">Margin</th>
              <th className="p-4 text-right">Ledger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {(data?.bookingLedgers || []).map((l) => (
              <tr key={l.id} className="hover:bg-white/[0.02]">
                <td className="p-4 font-mono text-xs text-[#E8D5A3]">{l.booking_number}</td>
                <td className="p-4">
                  <div className="font-medium">{l.client_name}</div>
                  <div className="text-xs text-[#C4B896]">{l.travel_date || 'TBD'} · {l.travelers} Pax</div>
                </td>
                <td className="p-4">{formatCurrency(l.gross)}</td>
                <td className="p-4 text-emerald-300">{formatCurrency(l.paid)}</td>
                <td className="p-4 text-amber-300">{formatCurrency(l.balance)}</td>
                <td className="p-4">{formatCurrency(l.expenses)}</td>
                <td className="p-4 font-medium text-[#E8D5A3]">{l.marginPct}%</td>
                <td className="p-4 text-right">
                  {l.client_id ? (
                    <Link to={`/admin/operations/clients/${l.client_id}`} className="inline-flex items-center gap-1 text-xs text-[#C4A35A] hover:underline">
                      Client File <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
