import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, RotateCw } from 'lucide-react';
import { buyingService } from '../api';
import { TextInput } from '../components/buying/FormFields';

const REPORT_TITLES: Record<string, string> = {
  'purchase-analytics': 'Purchase Analytics',
  'purchase-order-analysis': 'Purchase Order Analysis',
  'requested-items-to-order-and-receive': 'Requested Items to Order and Receive',
  'items-to-be-requested': 'Items To Be Requested',
  'item-wise-purchase-history': 'Item-wise Purchase History',
  'purchase-receipt-trends': 'Purchase Receipt Trends',
  'purchase-invoice-trends': 'Purchase Invoice Trends',
  'purchase-order-trends': 'Purchase Order Trends',
  'procurement-tracker': 'Procurement Tracker',
  'item-wise-consumption': 'Item Wise Consumption',
  'supplier-quotation-comparison': 'Supplier Quotation Comparison',
  'supplier-addresses-and-contacts': 'Supplier Addresses And Contacts',
  'subcontracted-raw-materials-to-transfer': 'Subcontracted Raw Materials To Be Transferred',
  'subcontracted-items-to-receive': 'Subcontracted Item To Be Received',
  'material-requests-without-quotations': 'Material Requests without Quotations',
};

export const BuyingReportPage: React.FC = () => {
  const { reportSlug = 'purchase-analytics' } = useParams();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [company, setCompany] = useState('Altensor');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [supplier, setSupplier] = useState('');

  const title = REPORT_TITLES[reportSlug] || reportSlug.replace(/-/g, ' ');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await buyingService.getReport(reportSlug, {
        company: company || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        supplier: supplier || undefined,
      });
      setRows(data);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [reportSlug, company, fromDate, toDate, supplier]);

  useEffect(() => {
    load();
  }, [load]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : ['Document', 'Supplier', 'Date', 'Amount', 'Status'];

  const exportCsv = () => {
    if (rows.length === 0) return;
    const header = columns.join(',');
    const body = rows.map((r) => columns.map((c) => JSON.stringify(r?.[c] ?? '')).join(',')).join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportSlug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">Query Report</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#202024] border border-slate-200 dark:border-zinc-700"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report Filters */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <TextInput label="Company" value={company} onChange={setCompany} />
        <TextInput label="From Date" type="date" value={fromDate} onChange={setFromDate} />
        <TextInput label="To Date" type="date" value={toDate} onChange={setToDate} />
        <TextInput label="Supplier" value={supplier} onChange={setSupplier} placeholder="Optional" />
      </div>

      {/* Report Table */}
      <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold uppercase text-slate-500">
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3 whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">
                    Hesabat yüklənir...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">
                    Seçilmiş filterlərə uyğun məlumat tapılmadı.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-2.5 whitespace-nowrap">
                        {String(row?.[col] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
