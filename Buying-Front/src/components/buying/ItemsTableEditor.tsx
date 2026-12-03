import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { buyingService } from '../../api';
import type { BuyingLineItem, GenericMasterRecord } from '../../types';
import { PremiumSelect } from '../common';

interface ItemsTableEditorProps {
  items: BuyingLineItem[];
  onChange: (items: BuyingLineItem[]) => void;
  showRate?: boolean;
  showWarehouse?: boolean;
  showRequiredBy?: boolean;
  currency?: string;
  readOnly?: boolean;
}

export const ItemsTableEditor: React.FC<ItemsTableEditorProps> = ({
  items,
  onChange,
  showRate = true,
  showWarehouse = true,
  showRequiredBy = true,
  currency = 'USD',
  readOnly = false,
}) => {
  const [catalogItems, setCatalogItems] = useState<GenericMasterRecord[]>([]);

  useEffect(() => {
    buyingService.listSetupResource('setup/items').then(setCatalogItems).catch(() => {});
  }, []);

  const addRow = () => {
    onChange([
      ...items,
      {
        itemCode: '',
        scheduleDate: new Date().toISOString().slice(0, 10),
        qty: 1,
        uom: 'Nos',
        rate: 0,
        amount: 0,
        warehouse: '',
      },
    ]);
  };

  const updateRow = (index: number, patch: Partial<BuyingLineItem>) => {
    const next = items.map((row, idx) => {
      if (idx !== index) return row;
      const merged = { ...row, ...patch };
      merged.amount = Number((Number(merged.qty || 0) * Number(merged.rate || 0)).toFixed(2));
      return merged;
    });
    onChange(next);
  };

  const removeRow = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              <th className="px-3 py-2.5 w-10">#</th>
              <th className="px-3 py-2.5">Item Code *</th>
              {showRequiredBy && <th className="px-3 py-2.5">Required By</th>}
              <th className="px-3 py-2.5 w-24">Quantity *</th>
              <th className="px-3 py-2.5 w-24">UOM *</th>
              {showRate && <th className="px-3 py-2.5 w-28">Rate ({currency})</th>}
              {showRate && <th className="px-3 py-2.5 w-28 text-right">Amount ({currency})</th>}
              {showWarehouse && <th className="px-3 py-2.5">Target Warehouse</th>}
              {!readOnly && <th className="px-3 py-2.5 w-10" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-xs text-slate-400 dark:text-zinc-500"
                >
                  Sətir yoxdur. Aşağıdakı "Add Row" düyməsi ilə məhsul əlavə edin.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={idx} className="text-xs">
                  <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                  <td className="px-3 py-2 min-w-[170px]">
                    {catalogItems.length > 0 ? (
                      <PremiumSelect
                        disabled={readOnly}
                        value={(item as any).itemId || item.itemCode || ''}
                        onValueChange={(val) => {
                          const found = catalogItems.find((c) => c.id === val || c.itemCode === val);
                          if (found) {
                            const rate = Number(found.standardRate ?? found.standardBuyingRate ?? item.rate ?? 0);
                            updateRow(idx, {
                              ...( { itemId: found.id } as any ),
                              itemCode: found.itemCode || found.name,
                              itemName: found.name,
                              uom: found.stockUom || item.uom || 'Nos',
                              rate,
                            });
                          } else {
                            updateRow(idx, { itemCode: val });
                          }
                        }}
                        options={catalogItems.map((c) => ({
                          value: c.id,
                          label: c.itemCode ? `${c.itemCode} — ${c.name}` : c.name,
                        }))}
                        placeholder="Item seçin..."
                      />
                    ) : (
                      <input
                        type="text"
                        disabled={readOnly}
                        value={item.itemCode}
                        onChange={(e) => updateRow(idx, { itemCode: e.target.value })}
                        placeholder="ITEM-001"
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    )}
                  </td>
                  {showRequiredBy && (
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        disabled={readOnly}
                        value={item.scheduleDate || ''}
                        onChange={(e) => updateRow(idx, { scheduleDate: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      disabled={readOnly}
                      value={item.qty}
                      onChange={(e) => updateRow(idx, { qty: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={item.uom}
                      onChange={(e) => updateRow(idx, { uom: e.target.value })}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </td>
                  {showRate && (
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        disabled={readOnly}
                        value={item.rate}
                        onChange={(e) => updateRow(idx, { rate: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </td>
                  )}
                  {showRate && (
                    <td className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">
                      {Number(item.amount || 0).toFixed(2)}
                    </td>
                  )}
                  {showWarehouse && (
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={item.warehouse || ''}
                        onChange={(e) => updateRow(idx, { warehouse: e.target.value })}
                        placeholder="Stores - Main"
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </td>
                  )}
                  {!readOnly && (
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Row</span>
        </button>
      )}
    </div>
  );
};
