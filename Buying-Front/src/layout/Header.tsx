import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Globe, Home } from 'lucide-react';
import { useTheme, useLanguage, type Language } from '../context';

const ROUTE_LABELS: Record<string, string> = {
  '': 'Buying',
  dashboard: 'Dashboard',
  'material-request': 'Material Request',
  'request-for-quotation': 'Request for Quotation',
  'supplier-quotation': 'Supplier Quotation',
  'purchase-order': 'Purchase Order',
  'purchase-invoice': 'Purchase Invoice',
  supplier: 'Supplier',
  'supplier-group': 'Supplier Group',
  item: 'Item',
  'item-price': 'Item Price',
  'price-list': 'Price List',
  'product-bundle': 'Product Bundle',
  'item-group': 'Item Group',
  'promotional-scheme': 'Promotional Scheme',
  'pricing-rule': 'Pricing Rule',
  address: 'Address',
  contact: 'Contact',
  'purchase-taxes-and-charges-template': 'Purchase Taxes and Charges Template',
  'terms-and-conditions': 'Terms and Conditions Template',
  'supplier-scorecard': 'Supplier Scorecard',
  'supplier-scorecard-criteria': 'Supplier Scorecard Criteria',
  'supplier-scorecard-variable': 'Supplier Scorecard Variable',
  'supplier-scorecard-standing': 'Supplier Scorecard Standing',
  'import-supplier-invoice': 'Import Supplier Invoice',
  settings: 'Buying Settings',
  reports: 'Reports',
  new: 'New',
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  const segments = location.pathname.split('/').filter(Boolean);

  const languages: Language[] = ['az', 'en', 'ru'];
  const nextLanguage = () => {
    const idx = languages.indexOf(language);
    setLanguage(languages[(idx + 1) % languages.length]);
  };

  return (
    <header className="h-12 px-4 sm:px-6 flex items-center justify-between bg-transparent sticky top-0 z-30">
      {/* Soft `/` Breadcrumbs matching Stock-Frontend */}
      <div className="flex items-center gap-2 text-xs min-w-0 overflow-hidden">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-slate-500 dark:text-[#71717A] hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
        >
          <Home className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Buying</span>
        </Link>

        {segments.map((seg, idx) => {
          const path = '/' + segments.slice(0, idx + 1).join('/');
          const isLast = idx === segments.length - 1;
          const label =
            ROUTE_LABELS[seg] ||
            decodeURIComponent(seg)
              .replace(/-/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());

          return (
            <React.Fragment key={path}>
              <span className="text-slate-300 dark:text-[#3F3F46]">/</span>
              {isLast ? (
                <span className="font-medium text-slate-900 dark:text-white truncate">
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className="text-slate-500 dark:text-[#71717A] hover:text-slate-900 dark:hover:text-white transition-colors truncate"
                >
                  {label}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Right Utilities (Soft Stock-Frontend style) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-amber-500 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-[#27272A] transition-colors"
          title={isDark ? 'Açıq tema' : 'Tünd tema'}
        >
          {isDark ? <Sun className="w-3.5 h-3.5 stroke-[1.75]" /> : <Moon className="w-3.5 h-3.5 stroke-[1.75]" />}
        </button>

        <button
          onClick={nextLanguage}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-600 dark:text-[#A1A1AA] hover:bg-slate-100 dark:hover:bg-[#27272A] transition-colors uppercase"
          title="Dili dəyiş"
        >
          <Globe className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>{language}</span>
        </button>
      </div>
    </header>
  );
};
