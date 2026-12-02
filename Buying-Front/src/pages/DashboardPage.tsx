import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, MoreHorizontal } from 'lucide-react';
import { buyingService } from '../api';
import type { BuyingDashboardData } from '../types';
import { formatCurrency } from '../utils';

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<BuyingDashboardData>({
    purchaseOrdersCount: 0,
    totalPurchaseAmount: 0,
    averageOrderValue: 0,
    monthlyTrends: DEFAULT_MONTHS.map((month) => ({ month, value: 0 })),
  });

  useEffect(() => {
    buyingService
      .getDashboard()
      .then((data) => {
        setDashboard({
          ...data,
          monthlyTrends:
            data.monthlyTrends.length > 0
              ? data.monthlyTrends
              : DEFAULT_MONTHS.map((month) => ({ month, value: 0 })),
        });
      })
      .catch(() => {});
  }, []);

  const maxTrend = Math.max(...dashboard.monthlyTrends.map((m) => m.value), 1);

  return (
    <div className="space-y-4">
      {/* Top 3 KPI Cards (Exact Stock-Frontend Dashboard layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            title: 'Purchase Orders Count',
            value: dashboard.purchaseOrdersCount,
            subtitle: 'Active purchase orders',
            to: '/purchase-order',
          },
          {
            title: 'Total Purchase Amount',
            value: formatCurrency(dashboard.totalPurchaseAmount, '$'),
            subtitle: 'Live from backend',
            to: '/reports/purchase-analytics',
          },
          {
            title: 'Average Order Values',
            value: formatCurrency(dashboard.averageOrderValue, '$'),
            subtitle: 'Monthly average',
            to: '/reports/purchase-order-analysis',
          },
        ].map((kpi) => (
          <div
            key={kpi.title}
            className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-normal text-slate-600 dark:text-[#A1A1AA]">
                {kpi.title}
              </span>
              <button
                type="button"
                onClick={() => navigate(kpi.to)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#27272A] transition-colors"
              >
                <MoreHorizontal className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white my-0.5">
              {kpi.value}
            </h3>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-[#71717A]">{kpi.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Main Chart */}
      <div className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-2xl p-5 shadow-xs">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Purchase Order Trends
            </h2>
            <p className="text-[11px] text-slate-400 dark:text-[#71717A] mt-0.5">
              Last synced just now
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <button
              type="button"
              onClick={() => navigate('/reports/purchase-order-trends')}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports/purchase-order-trends')}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="relative h-52 flex flex-col justify-between">
          {[200, 150, 100, 50, 0].map((tick) => (
            <div key={tick} className="flex items-center gap-3 w-full">
              <span className="w-9 text-right text-[10px] text-slate-400 dark:text-[#71717A] shrink-0">
                {tick === 0 ? '0' : `${tick} K`}
              </span>
              <div className="flex-1 border-b border-slate-100 dark:border-[#27272A]/70" />
            </div>
          ))}
          <div className="absolute inset-0 left-12 flex items-end gap-2 pb-2 pt-3">
            {dashboard.monthlyTrends.map((point) => {
              const pct = point.value > 0 ? Math.max(4, Math.round((point.value / maxTrend) * 100)) : 0;
              return (
                <div key={point.month} className="flex-1 h-full flex flex-col justify-end items-center group">
                  {pct > 0 && (
                    <div
                      style={{ height: `${pct}%` }}
                      title={`${point.month}: ${formatCurrency(point.value, '$')}`}
                      className="w-full max-w-[22px] rounded-t bg-sky-500/75 group-hover:bg-sky-400 transition-colors"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="pl-12 flex justify-between pt-1">
          {dashboard.monthlyTrends.map((m) => (
            <span key={m.month} className="flex-1 text-center text-[10px] text-slate-400 dark:text-[#71717A]">
              {m.month}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom 2 Trend Cards (Matching Stock-Frontend Dashboard bottom row) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-2xl p-5 shadow-xs">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Purchase Invoice Trends
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-[#71717A] mt-0.5">
                Last synced just now
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-[#27272A]">
                Last Year
              </span>
              <span className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-[#27272A]">
                Monthly
              </span>
            </div>
          </div>
          <div className="h-28 flex items-center justify-center text-xs text-slate-400 dark:text-[#71717A] border-t border-slate-100 dark:border-[#27272A]/70">
            No data yet
          </div>
        </div>

        <div className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-2xl p-5 shadow-xs">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Supplier Quotation Trends
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-[#71717A] mt-0.5">
                Last synced just now
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-[#27272A]">
                Last Year
              </span>
              <span className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-[#27272A]">
                Monthly
              </span>
            </div>
          </div>
          <div className="h-28 flex items-center justify-center text-xs text-slate-400 dark:text-[#71717A] border-t border-slate-100 dark:border-[#27272A]/70">
            No data yet
          </div>
        </div>
      </div>
    </div>
  );
};
