import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  Home,
  BarChart3,
  ClipboardList,
  FileQuestion,
  FileCheck2,
  ShoppingCart,
  Receipt,
  Database,
  FileSpreadsheet,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
} from 'lucide-react';
import buyingLogo from '../assets/Buying-Logo.svg';
import { useTheme } from '../context';

interface SidebarProps {
  onOpenSearch: () => void;
  onOpenNotification: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const primaryItems = [
  { name: 'Home', to: '/', icon: Home },
  { name: 'Dashboard', to: '/dashboard', icon: BarChart3 },
  { name: 'Material Request', to: '/material-request', icon: ClipboardList },
  { name: 'Request for Quotation', to: '/request-for-quotation', icon: FileQuestion },
  { name: 'Supplier Quotation', to: '/supplier-quotation', icon: FileCheck2 },
  { name: 'Purchase Order', to: '/purchase-order', icon: ShoppingCart },
  { name: 'Purchase Invoice', to: '/purchase-invoice', icon: Receipt },
];

const setupItems = [
  { name: 'Supplier', to: '/supplier' },
  { name: 'Supplier Group', to: '/supplier-group' },
  { name: 'Item', to: '/item' },
  { name: 'Item Price', to: '/item-price' },
  { name: 'Price List', to: '/price-list' },
  { name: 'Product Bundle', to: '/product-bundle' },
  { name: 'Item Group', to: '/item-group' },
  { name: 'Promotional Scheme', to: '/promotional-scheme' },
  { name: 'Pricing Rule', to: '/pricing-rule' },
  { name: 'Address', to: '/address' },
  { name: 'Contact', to: '/contact' },
  { name: 'Purchase Taxes Template', to: '/purchase-taxes-and-charges-template' },
  { name: 'Terms & Conditions', to: '/terms-and-conditions' },
  { name: 'Supplier Scorecard', to: '/supplier-scorecard' },
  { name: 'Scorecard Criteria', to: '/supplier-scorecard-criteria' },
  { name: 'Scorecard Variable', to: '/supplier-scorecard-variable' },
  { name: 'Scorecard Standing', to: '/supplier-scorecard-standing' },
  { name: 'Import Supplier Invoice', to: '/import-supplier-invoice' },
];

const reportsItems = [
  { name: 'Purchase Analytics', to: '/reports/purchase-analytics' },
  { name: 'Purchase Order Analysis', to: '/reports/purchase-order-analysis' },
  { name: 'Items to Order and Receive', to: '/reports/requested-items-to-order-and-receive' },
  { name: 'Items To Be Requested', to: '/reports/items-to-be-requested' },
  { name: 'Item-wise Purchase History', to: '/reports/item-wise-purchase-history' },
  { name: 'Purchase Receipt Trends', to: '/reports/purchase-receipt-trends' },
  { name: 'Purchase Invoice Trends', to: '/reports/purchase-invoice-trends' },
  { name: 'Purchase Order Trends', to: '/reports/purchase-order-trends' },
  { name: 'Procurement Tracker', to: '/reports/procurement-tracker' },
  { name: 'Item Wise Consumption', to: '/reports/item-wise-consumption' },
  { name: 'Supplier Quotation Comparison', to: '/reports/supplier-quotation-comparison' },
  { name: 'Supplier Addresses & Contacts', to: '/reports/supplier-addresses-and-contacts' },
  { name: 'Subcontracted Raw Materials', to: '/reports/subcontracted-raw-materials-to-transfer' },
  { name: 'Subcontracted Items to Receive', to: '/reports/subcontracted-items-to-receive' },
  { name: 'MR Without Quotations', to: '/reports/material-requests-without-quotations' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenSearch,
  onOpenNotification,
  isCollapsed,
  setIsCollapsed,
}) => {
  const location = useLocation();
  const { isDark } = useTheme();
  const [isBrandMenuOpen, setIsBrandMenuOpen] = useState(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);

  const isSetupActive = setupItems.some((item) => location.pathname.startsWith(item.to));
  const isReportsActive = location.pathname.startsWith('/reports');

  const [setupOpen, setSetupOpen] = useState(isSetupActive);
  const [reportsOpen, setReportsOpen] = useState(isReportsActive);

  useEffect(() => {
    if (isSetupActive) setSetupOpen(true);
  }, [isSetupActive]);

  useEffect(() => {
    if (isReportsActive) setReportsOpen(true);
  }, [isReportsActive]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (brandMenuRef.current && !brandMenuRef.current.contains(e.target as Node)) {
        setIsBrandMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const desktopUrl = (import.meta.env.VITE_INFO_WEB_URL || 'https://info.altensor.com') + '/desktop';
  const crmUrl = import.meta.env.VITE_CRM_WEB_URL || 'https://crm.altensor.com';
  const tmsUrl = import.meta.env.VITE_TMS_WEB_URL || 'https://tms.altensor.com';
  const accUrl = import.meta.env.VITE_ACC_WEB_URL || 'https://accounting.altensor.com';
  const stockUrl = import.meta.env.VITE_STOCK_WEB_URL || 'https://stock.altensor.com';

  const apps = [
    { name: 'Desktop', url: desktopUrl, color: 'bg-slate-600' },
    { name: 'Task Management', url: tmsUrl, color: 'bg-indigo-600' },
    { name: 'Altensor CRM', url: crmUrl, color: 'bg-fuchsia-600' },
    { name: 'Accounting', url: accUrl, color: 'bg-emerald-600' },
    { name: 'Stock', url: stockUrl, color: 'bg-cyan-600' },
  ];

  return (
    <aside
      className={`${
        isCollapsed ? 'w-16' : 'w-56'
      } h-screen sticky top-0 bg-white dark:bg-[#18181B] text-slate-700 dark:text-[#A1A1AA] border-r border-slate-200 dark:border-[#27272A] flex flex-col justify-between p-2.5 select-none z-40 shrink-0 font-sans transition-all duration-200`}
    >
      {/* Upper Section */}
      <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
        {/* Brand Header (Exact Stock-Frontend style) */}
        <div className="relative mb-1" ref={brandMenuRef}>
          <div
            onClick={() => setIsBrandMenuOpen(!isBrandMenuOpen)}
            className={`flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#27272A] cursor-pointer transition-all ${
              isCollapsed ? 'justify-center p-1' : ''
            }`}
            title={isCollapsed ? 'Buying - Altensor ERP' : undefined}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 p-1.5 transition-colors ${
                  isDark
                    ? 'bg-[#0B0F17] border border-slate-800/90 shadow-sm'
                    : 'bg-white border border-slate-200/90 shadow-xs'
                }`}
              >
                <img src={buyingLogo} alt="Buying Logo" className="w-full h-full object-contain" />
              </div>

              {!isCollapsed && (
                <div className="flex flex-col text-left min-w-0 leading-tight">
                  <span className="font-semibold text-slate-900 dark:text-white text-[13.5px] tracking-tight truncate">
                    Buying
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-[#71717A] truncate font-normal">
                    Altensor ERP
                  </span>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1 stroke-[1.75]" />
            )}
          </div>

          {isBrandMenuOpen && (
            <div className="animate-dropdown-in absolute top-12 left-0 w-52 bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#2C2C2E] rounded-xl shadow-[0_14px_34px_-8px_rgba(0,0,0,0.32)] p-1.5 z-50 text-xs text-slate-700 dark:text-[#D4D4D8]">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Ecosystem Apps
              </div>
              {apps.map((app) => (
                <a
                  key={app.name}
                  href={app.url}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${app.color}`} />
                    <span className="text-xs">{app.name}</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Search with Ctrl+K */}
        <button
          onClick={onOpenSearch}
          className={`flex items-center ${
            isCollapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
          } rounded-lg text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-900 dark:hover:text-white text-xs font-normal transition-all group mb-0.5`}
          title={isCollapsed ? 'Search (Ctrl+K)' : undefined}
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 stroke-[1.75] text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white shrink-0" />
            {!isCollapsed && <span className="text-[13px]">Search</span>}
          </div>
          {!isCollapsed && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-slate-200 dark:border-[#2E2E33] bg-slate-50 dark:bg-[#242427] text-slate-400 pointer-events-none">
              Ctrl+K
            </span>
          )}
        </button>

        {/* Notification */}
        <button
          onClick={onOpenNotification}
          className={`flex items-center ${
            isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2.5 py-1.5'
          } rounded-lg text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-900 dark:hover:text-white text-xs font-normal transition-all group mb-1.5`}
          title={isCollapsed ? 'Notification' : undefined}
        >
          <Bell className="w-4 h-4 stroke-[1.75] text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white shrink-0" />
          {!isCollapsed && <span className="text-[13px]">Notification</span>}
        </button>

        {/* Scrollable Navigation List */}
        <div className="flex-1 overflow-y-auto pr-0.5 space-y-0.5">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center ${
                    isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2.5 py-1.5'
                  } rounded-lg text-[13px] transition-all duration-150 ${
                    isActive
                      ? 'bg-slate-100 dark:bg-[#27272A] text-slate-900 dark:text-white font-medium'
                      : 'text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white font-normal'
                  }`
                }
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="w-4 h-4 stroke-[1.75] shrink-0" />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}

          {/* Setup Collapsible Group */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                if (isCollapsed) setIsCollapsed(false);
                setSetupOpen((p) => !p);
              }}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
              } rounded-lg text-[13px] transition-all duration-150 ${
                isSetupActive
                  ? 'text-slate-900 dark:text-white font-medium'
                  : 'text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white font-normal'
              }`}
              title={isCollapsed ? 'Setup' : undefined}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Database className="w-4 h-4 stroke-[1.75] shrink-0" />
                {!isCollapsed && <span className="truncate">Setup</span>}
              </span>
              {!isCollapsed &&
                (setupOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                ))}
            </button>

            {!isCollapsed && setupOpen && (
              <div className="mt-0.5 ml-3.5 pl-2.5 border-l border-slate-200 dark:border-[#27272A] space-y-0.5">
                {setupItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `block px-2 py-1 rounded-md text-[12px] truncate transition-colors ${
                        isActive
                          ? 'bg-slate-100 dark:bg-[#27272A] text-slate-900 dark:text-white font-medium'
                          : 'text-slate-500 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Reports Collapsible Group */}
          <div>
            <button
              type="button"
              onClick={() => {
                if (isCollapsed) setIsCollapsed(false);
                setReportsOpen((p) => !p);
              }}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
              } rounded-lg text-[13px] transition-all duration-150 ${
                isReportsActive
                  ? 'text-slate-900 dark:text-white font-medium'
                  : 'text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white font-normal'
              }`}
              title={isCollapsed ? 'Reports' : undefined}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <FileSpreadsheet className="w-4 h-4 stroke-[1.75] shrink-0" />
                {!isCollapsed && <span className="truncate">Reports</span>}
              </span>
              {!isCollapsed &&
                (reportsOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                ))}
            </button>

            {!isCollapsed && reportsOpen && (
              <div className="mt-0.5 ml-3.5 pl-2.5 border-l border-slate-200 dark:border-[#27272A] space-y-0.5">
                {reportsItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `block px-2 py-1 rounded-md text-[12px] truncate transition-colors ${
                        isActive
                          ? 'bg-slate-100 dark:bg-[#27272A] text-slate-900 dark:text-white font-medium'
                          : 'text-slate-500 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center ${
                isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2.5 py-1.5'
              } rounded-lg text-[13px] transition-all duration-150 ${
                isActive
                  ? 'bg-slate-100 dark:bg-[#27272A] text-slate-900 dark:text-white font-medium'
                  : 'text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white font-normal'
              }`
            }
            title={isCollapsed ? 'Settings' : undefined}
          >
            <Settings className="w-4 h-4 stroke-[1.75] shrink-0" />
            {!isCollapsed && <span className="truncate">Settings</span>}
          </NavLink>
        </div>
      </div>

      {/* Bottom Collapse Button (Exact Stock-Frontend style) */}
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={`mt-2 flex items-center ${
          isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2.5 py-1.5'
        } rounded-lg text-[13px] text-slate-500 dark:text-[#A1A1AA] hover:bg-slate-100 dark:hover:bg-[#27272A] hover:text-slate-900 dark:hover:text-white transition-colors`}
        title={isCollapsed ? 'Expand' : 'Collapse'}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 stroke-[1.75]" />
        ) : (
          <>
            <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
            <span>Collapse</span>
          </>
        )}
      </button>
    </aside>
  );
};
