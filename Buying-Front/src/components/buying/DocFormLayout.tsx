import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Save, Send, Ban } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { DropdownButton, type DropdownOption } from './DropdownButton';

interface FormTab {
  id: string;
  label: string;
}

interface DocFormLayoutProps {
  title: string;
  subtitle?: string;
  status?: string;
  onBack: () => void;
  tabs: FormTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onSave?: () => void;
  saving?: boolean;
  onSubmit?: () => void;
  onCancelDoc?: () => void;
  getItemsOptions?: DropdownOption[];
  toolsOptions?: DropdownOption[];
  statusOptions?: DropdownOption[];
  createOptions?: DropdownOption[];
  viewOptions?: DropdownOption[];
  children: React.ReactNode;
}

export const FormSection: React.FC<{
  title: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, collapsible = false, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] overflow-hidden">
      <button
        type="button"
        disabled={!collapsible}
        onClick={() => collapsible && setOpen((p) => !p)}
        className={`w-full px-5 py-3.5 flex items-center justify-between text-left border-b border-slate-100 dark:border-zinc-800 ${
          collapsible ? 'hover:bg-slate-50 dark:hover:bg-zinc-800/40 cursor-pointer' : 'cursor-default'
        }`}
      >
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200">
          {title}
        </span>
        {collapsible &&
          (open ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          ))}
      </button>
      {open && <div className="p-5">{children}</div>}
    </div>
  );
};

export const DocFormLayout: React.FC<DocFormLayoutProps> = ({
  title,
  subtitle,
  status = 'Draft',
  onBack,
  tabs,
  activeTab,
  onTabChange,
  onSave,
  saving = false,
  onSubmit,
  onCancelDoc,
  getItemsOptions = [],
  toolsOptions = [],
  statusOptions = [],
  createOptions = [],
  viewOptions = [],
  children,
}) => {
  return (
    <div className="space-y-4">
      {/* Sticky Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-lg bg-white dark:bg-[#202024] border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h2>
              <StatusBadge status={status} />
            </div>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DropdownButton label="Get Items From" options={getItemsOptions} />
          <DropdownButton label="Tools" options={toolsOptions} />
          <DropdownButton label="Status" options={statusOptions} />
          <DropdownButton label="View" options={viewOptions} />
          <DropdownButton label="Create" options={createOptions} variant="primary" />

          {onSubmit && status === 'Draft' && (
            <button
              type="button"
              onClick={onSubmit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          )}

          {onCancelDoc && status !== 'Draft' && status !== 'Cancelled' && (
            <button
              type="button"
              onClick={onCancelDoc}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600/10 hover:bg-rose-600/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 transition-colors"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}

          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Yadda saxlanır...' : 'Save'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Frappe-style Form Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-zinc-800 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="space-y-4">{children}</div>
    </div>
  );
};
