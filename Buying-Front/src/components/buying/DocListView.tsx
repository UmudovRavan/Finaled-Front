import React, { useMemo, useState } from 'react';
import { Plus, RotateCw, ArrowUpDown, X, Filter } from 'lucide-react';
import { DropdownButton, type DropdownOption } from './DropdownButton';
import { PremiumSelect } from '../common';

export interface ListFilterField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date';
  options?: string[];
  placeholder?: string;
}

export interface ListColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right';
  render?: (row: T) => React.ReactNode;
}

interface DocListViewProps<T extends { id: string }> {
  title: string;
  addButtonLabel: string;
  onAdd: () => void;
  onRefresh: () => void;
  loading?: boolean;
  rows: T[];
  columns: ListColumn<T>[];
  filters?: ListFilterField[];
  onRowClick: (row: T) => void;
  bulkActions?: Array<{
    label: string;
    danger?: boolean;
    onExecute: (selectedIds: string[]) => Promise<void> | void;
  }>;
  emptyText?: string;
}

export function DocListView<T extends { id: string }>({
  title,
  addButtonLabel,
  onAdd,
  onRefresh,
  loading = false,
  rows,
  columns,
  filters = [],
  onRowClick,
  bulkActions = [],
  emptyText = 'Hələ heç bir qeyd tapılmadı.',
}: DocListViewProps<T>) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredRows = useMemo(() => {
    const active = Object.entries(filterValues).filter(([, v]) => v.trim() !== '');
    let result = rows;
    if (active.length > 0) {
      result = rows.filter((row: any) =>
        active.every(([k, val]) => {
          const cell = String(row?.[k] ?? '').toLowerCase();
          return cell.includes(val.trim().toLowerCase());
        })
      );
    }
    return sortAsc ? [...result].reverse() : result;
  }, [rows, filterValues, sortAsc]);

  const allSelected = filteredRows.length > 0 && selectedIds.length === filteredRows.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRows.map((r) => r.id));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const bulkOptions: DropdownOption[] = bulkActions.map((act) => ({
    label: act.label,
    danger: act.danger,
    onClick: async () => {
      await act.onExecute(selectedIds);
      setSelectedIds([]);
    },
  }));

  const hasActiveFilters = Object.values(filterValues).some((v) => v.trim() !== '');

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 font-medium">
            {filteredRows.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && bulkOptions.length > 0 && (
            <DropdownButton label={`Actions (${selectedIds.length})`} options={bulkOptions} />
          )}

          <button
            type="button"
            onClick={() => setSortAsc((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#202024] border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            title="Sıralamanı dəyiş"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{sortAsc ? 'Ascending' : 'Descending'}</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-lg bg-white dark:bg-[#202024] border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            title="Yenilə"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{addButtonLabel}</span>
          </button>
        </div>
      </div>

      {/* Filters Card */}
      {filters.length > 0 && (
        <div className="p-3 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>
          {filters.map((f) =>
            f.type === 'select' ? (
              <PremiumSelect
                key={f.key}
                value={filterValues[f.key] || ''}
                onValueChange={(val) =>
                  setFilterValues((prev) => ({ ...prev, [f.key]: val }))
                }
                options={[
                  { value: '', label: `${f.label}: All` },
                  ...(f.options || []).map((opt) => ({ value: opt, label: opt })),
                ]}
                className="min-w-[155px]"
              />
            ) : (
              <input
                key={f.key}
                type={f.type}
                value={filterValues[f.key] || ''}
                onChange={(e) =>
                  setFilterValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
                placeholder={f.placeholder || f.label}
                className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 min-w-[140px]"
              />
            )
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilterValues({})}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear all filters</span>
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="rounded border-slate-300 dark:border-zinc-700 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {loading && filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-4 py-12 text-center text-xs text-slate-500 dark:text-zinc-400"
                  >
                    Yüklənir...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-4 py-12 text-center text-xs text-slate-500 dark:text-zinc-400"
                  >
                    {emptyText}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row: any) => {
                  const isChecked = selectedIds.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      onClick={() => onRowClick(row)}
                      className="hover:bg-slate-50/90 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors"
                    >
                      <td
                        className="px-4 py-3"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleRow(row.id)}
                          className="rounded border-slate-300 dark:border-zinc-700 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 text-xs text-slate-700 dark:text-zinc-200 ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {col.render ? col.render(row) : row?.[col.key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
