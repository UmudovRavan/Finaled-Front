import React, { useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BuyingTaxRow } from '../../types';
import { PremiumSelect } from '../common';

interface TaxesTableEditorProps {
  taxes: BuyingTaxRow[];
  netTotal: number;
  onChange: (taxes: BuyingTaxRow[]) => void;
  currency?: string;
  readOnly?: boolean;
}

export const TaxesTableEditor: React.FC<TaxesTableEditorProps> = ({
  taxes,
  netTotal,
  onChange,
  currency = 'USD',
  readOnly = false,
}) => {
  const recalculate = (rows: BuyingTaxRow[], baseNet = netTotal) => {
    let runningTotal = baseNet;
    return rows.map((row) => {
      const rate = Number(row.rate || 0);
      const taxAmount =
        row.chargeType === 'Actual'
          ? Number(row.taxAmount || 0)
          : Number(((baseNet * rate) / 100).toFixed(2));
      runningTotal = Number((runningTotal + taxAmount).toFixed(2));
      return {
        ...row,
        netAmount: baseNet,
        taxAmount,
        total: runningTotal,
      };
    });
  };

  useEffect(() => {
    if (taxes.length === 0) return;
    const updated = recalculate(taxes, netTotal);
    const changed = updated.some(
      (u, idx) =>
        u.taxAmount !== taxes[idx]?.taxAmount ||
        u.total !== taxes[idx]?.total ||
        u.netAmount !== taxes[idx]?.netAmount
    );
    if (changed) {
      onChange(updated);
    }
  }, [netTotal]);

  const addRow = () => {
    onChange(
      recalculate([
        ...taxes,
        {
          chargeType: 'On Net Total',
          accountHead: 'VAT 18%',
          rate: 18,
          netAmount: netTotal,
          taxAmount: 0,
          total: netTotal,
        },
      ])
    );
  };

  const updateRow = (index: number, patch: Partial<BuyingTaxRow>) => {
    const next = taxes.map((r, i) => (i === index ? { ...r, ...patch } : r));
    onChange(recalculate(next));
  };

  const removeRow = (index: number) => {
    onChange(recalculate(taxes.filter((_, i) => i !== index)));
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              <th className="px-3 py-2.5 w-10">#</th>
              <th className="px-3 py-2.5">Type *</th>
              <th className="px-3 py-2.5">Account Head *</th>
              <th className="px-3 py-2.5 w-24">Tax Rate (%)</th>
              <th className="px-3 py-2.5 w-28 text-right">Amount ({currency})</th>
              <th className="px-3 py-2.5 w-28 text-right">Total ({currency})</th>
              {!readOnly && <th className="px-3 py-2.5 w-10" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
            {taxes.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-5 text-center text-xs text-slate-400 dark:text-zinc-500"
                >
                  Vergi və ya əlavə xərc sətri yoxdur.
                </td>
              </tr>
            ) : (
              taxes.map((row, idx) => (
                <tr key={idx} className="text-xs">
                  <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <PremiumSelect
                      disabled={readOnly}
                      value={row.chargeType}
                      onValueChange={(val) =>
                        updateRow(idx, { chargeType: val as BuyingTaxRow['chargeType'] })
                      }
                      options={[
                        'On Net Total',
                        'Actual',
                        'On Previous Row Amount',
                        'On Previous Row Total',
                      ]}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={row.accountHead}
                      onChange={(e) => updateRow(idx, { accountHead: e.target.value })}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      step="any"
                      disabled={readOnly || row.chargeType === 'Actual'}
                      value={row.rate}
                      onChange={(e) => updateRow(idx, { rate: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white"
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-slate-800 dark:text-zinc-200">
                    {row.chargeType === 'Actual' && !readOnly ? (
                      <input
                        type="number"
                        step="any"
                        value={row.taxAmount}
                        onChange={(e) => updateRow(idx, { taxAmount: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-right"
                      />
                    ) : (
                      Number(row.taxAmount || 0).toFixed(2)
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">
                    {Number(row.total || 0).toFixed(2)}
                  </td>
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
          <span>Add Tax Row</span>
        </button>
      )}
    </div>
  );
};
