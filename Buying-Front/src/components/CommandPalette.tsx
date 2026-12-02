import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Home, BarChart3, ShoppingCart, FileQuestion, FileCheck2, Receipt, Users, Settings, FileSpreadsheet, X } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickRoutes = [
  { name: 'Buying Workspace (Home)', path: '/', icon: Home },
  { name: 'Buying Dashboard', path: '/dashboard', icon: BarChart3 },
  { name: 'Purchase Order', path: '/purchase-order', icon: ShoppingCart },
  { name: 'New Purchase Order', path: '/purchase-order/new', icon: ShoppingCart },
  { name: 'Request for Quotation (RFQ)', path: '/request-for-quotation', icon: FileQuestion },
  { name: 'Supplier Quotation', path: '/supplier-quotation', icon: FileCheck2 },
  { name: 'Purchase Invoice', path: '/purchase-invoice', icon: Receipt },
  { name: 'Material Request', path: '/material-request', icon: ShoppingCart },
  { name: 'Supplier', path: '/supplier', icon: Users },
  { name: 'Supplier Group', path: '/supplier-group', icon: Users },
  { name: 'Item', path: '/item', icon: ShoppingCart },
  { name: 'Item Price', path: '/item-price', icon: ShoppingCart },
  { name: 'Price List', path: '/price-list', icon: ShoppingCart },
  { name: 'Buying Settings', path: '/settings', icon: Settings },
  { name: 'Purchase Analytics Report', path: '/reports/purchase-analytics', icon: FileSpreadsheet },
  { name: 'Purchase Order Analysis', path: '/reports/purchase-order-analysis', icon: FileSpreadsheet },
  { name: 'Supplier Quotation Comparison', path: '/reports/supplier-quotation-comparison', icon: FileSpreadsheet },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = quickRoutes.filter((r) =>
    r.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Səhifə, sənəd və ya hesabat axtar..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2 max-h-80 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">Nəticə tapılmadı</p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors"
                >
                  <Icon className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
