import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { buyingService } from '../api';
import { FormSection } from '../components/buying';
import { CheckboxInput, SelectInput, TextInput } from '../components/buying/FormFields';
import type { BuyingSettingsDto } from '../types';
import { toast } from '../utils';

const DEFAULT_SETTINGS: BuyingSettingsDto = {
  supplierNamingBy: 'Supplier Name',
  defaultSupplierGroup: 'All Supplier Groups',
  defaultBuyingPriceList: 'Standard Buying',
  maintainSameRate: true,
  maintainSameRateAction: 'Stop',
  roleToOverrideStopAction: '',
  poRequired: 'No',
  prRequired: 'No',
  projectUpdateFrequency: 'Each Transaction',
  overOrderAllowance: 0,
  allowMultipleItems: false,
  allowNegativeRatesForItems: false,
  setValuationRateForRejectedMaterials: false,
  disableLastPurchaseRate: false,
  billForRejectedQuantityInPurchaseInvoice: false,
  useTransactionDateExchangeRate: false,
  allowZeroQtyInSupplierQuotation: false,
  allowZeroQtyInRequestForQuotation: false,
  allowZeroQtyInPurchaseOrder: false,
  blanketOrderAllowance: 0,
  backflushRawMaterialsOfSubcontractBasedOn: 'BOM',
  overTransferAllowance: 0,
  autoCreateSubcontractingOrder: false,
  autoCreatePurchaseReceipt: false,
  fixedEmail: '',
};

const TABS = [
  { id: 'defaults', label: 'Defaults' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'transactions', label: 'Transaction Settings' },
  { id: 'subcontracting', label: 'Subcontracting Settings' },
  { id: 'rfq', label: 'Request for Quotation' },
  { id: 'naming', label: 'Document Naming' },
];

const NAMING_SERIES = [
  { doctype: 'Material Request', series: 'MAT-MR-.YYYY.-' },
  { doctype: 'Request for Quotation', series: 'PUR-RFQ-.YYYY.-' },
  { doctype: 'Purchase Order', series: 'PUR-ORD-.YYYY.-' },
  { doctype: 'Purchase Invoice', series: 'ACC-PINV-.YYYY.- / ACC-PINV-RET-.YYYY.-' },
  { doctype: 'Purchase Receipt', series: 'MAT-PRE-.YYYY.- / MAT-PR-RET-.YYYY.-' },
];

export const BuyingSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('defaults');
  const [settings, setSettings] = useState<BuyingSettingsDto>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    buyingService
      .getBuyingSettings()
      .then((data) => setSettings({ ...DEFAULT_SETTINGS, ...data }))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      await buyingService.updateBuyingSettings(settings);
      toast.success('Buying Settings yeniləndi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Buying Settings</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Satınalma modulunun qlobal konfiqurasiyası
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Yadda saxlanır...' : 'Save'}</span>
        </button>
      </div>

      {/* 6 Frappe Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-zinc-800 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === t.id
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'defaults' && (
        <FormSection title="Supplier Defaults">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectInput
              label="Supplier Naming By"
              value={settings.supplierNamingBy}
              onChange={(v) =>
                setSettings({ ...settings, supplierNamingBy: v as BuyingSettingsDto['supplierNamingBy'] })
              }
              options={['Supplier Name', 'Naming Series', 'Auto Name']}
            />
            <TextInput
              label="Default Supplier Group"
              value={settings.defaultSupplierGroup}
              onChange={(v) => setSettings({ ...settings, defaultSupplierGroup: v })}
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'pricing' && (
        <FormSection title="Pricing">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <TextInput
              label="Default Buying Price List"
              value={settings.defaultBuyingPriceList}
              onChange={(v) => setSettings({ ...settings, defaultBuyingPriceList: v })}
            />
            <SelectInput
              label="Action if same rate is not maintained"
              required
              value={settings.maintainSameRateAction}
              onChange={(v) => setSettings({ ...settings, maintainSameRateAction: v as 'Stop' | 'Warn' })}
              options={['Stop', 'Warn']}
            />
            <TextInput
              label="Role allowed to override stop action"
              value={settings.roleToOverrideStopAction}
              onChange={(v) => setSettings({ ...settings, roleToOverrideStopAction: v })}
            />
          </div>
          <CheckboxInput
            label="Maintain same rate throughout the purchase cycle"
            checked={settings.maintainSameRate}
            onChange={(v) => setSettings({ ...settings, maintainSameRate: v })}
          />
        </FormSection>
      )}

      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <FormSection title="Transaction Settings">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <SelectInput
                label="Is Purchase Order required for Purchase Invoice & Receipt creation?"
                value={settings.poRequired}
                onChange={(v) => setSettings({ ...settings, poRequired: v as 'No' | 'Yes' })}
                options={['No', 'Yes']}
              />
              <SelectInput
                label="Is Purchase Receipt required for Purchase Invoice creation?"
                value={settings.prRequired}
                onChange={(v) => setSettings({ ...settings, prRequired: v as 'No' | 'Yes' })}
                options={['No', 'Yes']}
              />
              <SelectInput
                label="How often should project be updated of Total Purchase Cost?"
                value={settings.projectUpdateFrequency}
                onChange={(v) =>
                  setSettings({
                    ...settings,
                    projectUpdateFrequency: v as BuyingSettingsDto['projectUpdateFrequency'],
                  })
                }
                options={['Each Transaction', 'Manual']}
              />
              <TextInput
                label="Over Order Allowance (%)"
                type="number"
                value={settings.overOrderAllowance}
                onChange={(v) => setSettings({ ...settings, overOrderAllowance: Number(v) })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CheckboxInput
                label="Allow Item to be added multiple times in a transaction"
                checked={settings.allowMultipleItems}
                onChange={(v) => setSettings({ ...settings, allowMultipleItems: v })}
              />
              <CheckboxInput
                label="Allow negative rates for Items"
                checked={settings.allowNegativeRatesForItems}
                onChange={(v) => setSettings({ ...settings, allowNegativeRatesForItems: v })}
              />
              <CheckboxInput
                label="Set valuation rate for rejected Materials"
                checked={settings.setValuationRateForRejectedMaterials}
                onChange={(v) => setSettings({ ...settings, setValuationRateForRejectedMaterials: v })}
              />
              <CheckboxInput
                label="Disable last purchase rate"
                checked={settings.disableLastPurchaseRate}
                onChange={(v) => setSettings({ ...settings, disableLastPurchaseRate: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Purchase Invoice & Zero-Quantity Line Items">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <CheckboxInput
                label="Bill for rejected quantity in Purchase Invoice"
                checked={settings.billForRejectedQuantityInPurchaseInvoice}
                onChange={(v) => setSettings({ ...settings, billForRejectedQuantityInPurchaseInvoice: v })}
              />
              <CheckboxInput
                label="Use Transaction Date Exchange Rate"
                checked={settings.useTransactionDateExchangeRate}
                onChange={(v) => setSettings({ ...settings, useTransactionDateExchangeRate: v })}
              />
              <CheckboxInput
                label="Allow Supplier Quotation with Zero Quantity"
                checked={settings.allowZeroQtyInSupplierQuotation}
                onChange={(v) => setSettings({ ...settings, allowZeroQtyInSupplierQuotation: v })}
              />
              <CheckboxInput
                label="Allow Request for Quotation with Zero Quantity"
                checked={settings.allowZeroQtyInRequestForQuotation}
                onChange={(v) => setSettings({ ...settings, allowZeroQtyInRequestForQuotation: v })}
              />
              <CheckboxInput
                label="Allow Purchase Order with Zero Quantity"
                checked={settings.allowZeroQtyInPurchaseOrder}
                onChange={(v) => setSettings({ ...settings, allowZeroQtyInPurchaseOrder: v })}
              />
            </div>
            <div className="max-w-xs">
              <TextInput
                label="Blanket Order Allowance (%)"
                type="number"
                value={settings.blanketOrderAllowance}
                onChange={(v) => setSettings({ ...settings, blanketOrderAllowance: Number(v) })}
              />
            </div>
          </FormSection>
        </div>
      )}

      {activeTab === 'subcontracting' && (
        <FormSection title="Subcontracting Settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <SelectInput
              label="Backflush raw materials of subcontract based on"
              value={settings.backflushRawMaterialsOfSubcontractBasedOn}
              onChange={(v) =>
                setSettings({
                  ...settings,
                  backflushRawMaterialsOfSubcontractBasedOn:
                    v as BuyingSettingsDto['backflushRawMaterialsOfSubcontractBasedOn'],
                })
              }
              options={['BOM', 'Material Transferred for Subcontract']}
            />
            <TextInput
              label="Over Transfer Allowance (%)"
              type="number"
              value={settings.overTransferAllowance}
              onChange={(v) => setSettings({ ...settings, overTransferAllowance: Number(v) })}
            />
          </div>
          <div className="flex flex-wrap gap-6">
            <CheckboxInput
              label="Auto create Subcontracting Order"
              checked={settings.autoCreateSubcontractingOrder}
              onChange={(v) => setSettings({ ...settings, autoCreateSubcontractingOrder: v })}
            />
            <CheckboxInput
              label="Auto create Purchase Receipt"
              checked={settings.autoCreatePurchaseReceipt}
              onChange={(v) => setSettings({ ...settings, autoCreatePurchaseReceipt: v })}
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'rfq' && (
        <FormSection title="Request for Quotation">
          <div className="max-w-md">
            <TextInput
              label="Fixed Outgoing Email Account"
              value={settings.fixedEmail}
              onChange={(v) => setSettings({ ...settings, fixedEmail: v })}
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'naming' && (
        <FormSection title="Document Naming">
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="px-4 py-2.5">Transaction</th>
                  <th className="px-4 py-2.5">Current Series</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {NAMING_SERIES.map((row) => (
                  <tr key={row.doctype}>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{row.doctype}</td>
                    <td className="px-4 py-2.5 font-mono text-indigo-500">{row.series}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FormSection>
      )}
    </div>
  );
};
