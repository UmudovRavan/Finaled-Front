import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Filter, MoreHorizontal } from 'lucide-react';
import { buyingService } from '../api';
import type { BuyingDashboardData } from '../types';
import { formatCurrency } from '../utils';

interface MasterCardSection {
  title: string;
  items: Array<{ name: string; to: string }>;
}

const masterSections: MasterCardSection[] = [
  {
    title: 'Buying',
    items: [
      { name: 'Material Request', to: '/material-request' },
      { name: 'Purchase Order', to: '/purchase-order' },
      { name: 'Purchase Invoice', to: '/purchase-invoice' },
      { name: 'Request for Quotation', to: '/request-for-quotation' },
      { name: 'Supplier Quotation', to: '/supplier-quotation' },
    ],
  },
  {
    title: 'Items & Pricing',
    items: [
      { name: 'Item', to: '/item' },
      { name: 'Item Price', to: '/item-price' },
      { name: 'Price List', to: '/price-list' },
      { name: 'Product Bundle', to: '/product-bundle' },
      { name: 'Item Group', to: '/item-group' },
      { name: 'Promotional Scheme', to: '/promotional-scheme' },
      { name: 'Pricing Rule', to: '/pricing-rule' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { name: 'Buying Settings', to: '/settings' },
      { name: 'Purchase Taxes and Charges Template', to: '/purchase-taxes-and-charges-template' },
      { name: 'Terms and Conditions Template', to: '/terms-and-conditions' },
    ],
  },
  {
    title: 'Supplier',
    items: [
      { name: 'Supplier', to: '/supplier' },
      { name: 'Supplier Group', to: '/supplier-group' },
      { name: 'Contact', to: '/contact' },
      { name: 'Address', to: '/address' },
    ],
  },
  {
    title: 'Supplier Scorecard',
    items: [
      { name: 'Supplier Scorecard', to: '/supplier-scorecard' },
      { name: 'Supplier Scorecard Variable', to: '/supplier-scorecard-variable' },
      { name: 'Supplier Scorecard Criteria', to: '/supplier-scorecard-criteria' },
      { name: 'Supplier Scorecard Standing', to: '/supplier-scorecard-standing' },
    ],
  },
  {
    title: 'Key Reports',
    items: [
      { name: 'Purchase Analytics', to: '/reports/purchase-analytics' },
      { name: 'Purchase Order Analysis', to: '/reports/purchase-order-analysis' },
      { name: 'Item Wise Consumption', to: '/reports/item-wise-consumption' },
      { name: 'Items to Order and Receive', to: '/reports/requested-items-to-order-and-receive' },
      { name: 'Purchase Order Trends', to: '/reports/purchase-order-trends' },
      { name: 'Procurement Tracker', to: '/reports/procurement-tracker' },
    ],
  },
  {
    title: 'Other Reports',
    items: [
      { name: 'Items To Be Requested', to: '/reports/items-to-be-requested' },
      { name: 'Item-wise Purchase History', to: '/reports/item-wise-purchase-history' },
      { name: 'Purchase Receipt Trends', to: '/reports/purchase-receipt-trends' },
      { name: 'Purchase Invoice Trends', to: '/reports/purchase-invoice-trends' },
      { name: 'Subcontracted Raw Materials To Be Transferred', to: '/reports/subcontracted-raw-materials-to-transfer' },
      { name: 'Subcontracted Item To Be Received', to: '/reports/subcontracted-items-to-receive' },
      { name: 'Supplier Quotation Comparison', to: '/reports/supplier-quotation-comparison' },
      { name: 'Material Requests without Quotations', to: '/reports/material-requests-without-quotations' },
      { name: 'Supplier Addresses And Contacts', to: '/reports/supplier-addresses-and-contacts' },
    ],
  },
  {
    title: 'Regional',
    items: [{ name: 'Import Supplier Invoice', to: '/import-supplier-invoice' }],
  },
];

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const HomePage: React.FC = () => {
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
      {/* 1. Purchase Order Trends Chart (Soft Stock-Frontend style) */}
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

        <div className="relative h-44 flex flex-col justify-between">
          {[600, 450, 300, 150, 0].map((tick) => (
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
                      className="w-full max-w-[20px] rounded-t bg-sky-500/75 group-hover:bg-sky-400 transition-colors"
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

      {/* 2. Three Soft KPI Cards (Exact StockKpiCard style) */}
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

      {/* 3. Reports & Masters (Compact Stock-Frontend style) */}
      <div className="pt-2">
        <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white mb-3">
          Reports & Masters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {masterSections.map((section) => (
            <div
              key={section.title}
              className="p-4 rounded-2xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] shadow-xs"
            >
              <h4 className="text-[13px] font-semibold text-slate-900 dark:text-white mb-2.5 pb-2 border-b border-slate-100 dark:border-[#27272A]">
                {section.title}
              </h4>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <button
                      type="button"
                      onClick={() => navigate(item.to)}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-slate-600 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors text-left"
                    >
                      <span className="truncate">{item.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-50" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
