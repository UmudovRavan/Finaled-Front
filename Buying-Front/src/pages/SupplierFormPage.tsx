import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buyingService } from '../api';
import { DocFormLayout, FormSection } from '../components/buying';
import { CheckboxInput, SelectInput, TextInput } from '../components/buying/FormFields';
import type { SupplierDto } from '../types';
import { toast } from '../utils';

const EMPTY_SUPPLIER: Partial<SupplierDto> = {
  supplierName: '',
  supplierType: 'Company',
  alias: '',
  supplierGroup: 'All Supplier Groups',
  country: 'Azerbaijan',
  defaultCurrency: 'USD',
  defaultBankAccount: '',
  defaultPriceList: 'Standard Buying',
  paymentTerms: '',
  taxId: '',
  taxCategory: '',
  isTransporter: false,
  isInternalSupplier: false,
  allowPurchaseInvoiceWithoutOrder: false,
  allowPurchaseInvoiceWithoutReceipt: false,
  disabled: false,
  isFrozen: false,
  onHold: false,
  website: '',
  supplierDetails: '',
};

export const SupplierFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<SupplierDto>>(EMPTY_SUPPLIER);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getSupplierById(id)
        .then((data) => setForm(data))
        .catch(() => toast.error('Xəta', 'Supplier yüklənə bilmədi.'));
    }
  }, [id, isNew]);

  const handleSave = async () => {
    if (!form.supplierName) {
      toast.error('Məlumat natamamdır', 'Supplier Name sahəsi mütləqdir.');
      return;
    }
    try {
      setSaving(true);
      if (isNew) {
        const created = await buyingService.createSupplier(form);
        navigate(`/supplier/${created.id}`, { replace: true });
      } else if (id) {
        setForm(await buyingService.updateSupplier(id, form));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DocFormLayout
      title={isNew ? 'New Supplier' : form.supplierName || form.name || 'Supplier'}
      subtitle={form.supplierGroup || 'Tədarükçü kartı'}
      status={form.disabled ? 'Disabled' : form.onHold ? 'On Hold' : 'Active'}
      onBack={() => navigate('/supplier')}
      tabs={[
        { id: 'details', label: 'Details' },
        { id: 'address', label: 'Address & Contact' },
        { id: 'accounting', label: 'Accounting' },
        { id: 'tax', label: 'Tax' },
        { id: 'settings', label: 'Settings' },
        { id: 'portal', label: 'Portal Users' },
        { id: 'more', label: 'More Info' },
        ...(!isNew ? [{ id: 'connections', label: 'Connections' }] : []),
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onSave={handleSave}
      saving={saving}
      createOptions={
        !isNew
          ? [
              { label: 'Request for Quotation', onClick: () => navigate('/request-for-quotation/new') },
              { label: 'Supplier Quotation', onClick: () => navigate('/supplier-quotation/new') },
              { label: 'Purchase Order', onClick: () => navigate('/purchase-order/new') },
              { label: 'Purchase Invoice', onClick: () => navigate('/purchase-invoice/new') },
            ]
          : []
      }
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="Supplier Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <TextInput
                label="Supplier Name"
                required
                value={form.supplierName}
                onChange={(v) => setForm({ ...form, supplierName: v })}
              />
              <SelectInput
                label="Supplier Type"
                required
                value={form.supplierType}
                onChange={(v) => setForm({ ...form, supplierType: v as SupplierDto['supplierType'] })}
                options={['Company', 'Individual', 'Partnership']}
              />
              <TextInput label="Alias" value={form.alias} onChange={(v) => setForm({ ...form, alias: v })} />
              <TextInput
                label="Supplier Group"
                value={form.supplierGroup}
                onChange={(v) => setForm({ ...form, supplierGroup: v })}
              />
              <TextInput label="Country" value={form.country} onChange={(v) => setForm({ ...form, country: v })} />
            </div>
          </FormSection>

          <FormSection title="Defaults">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <TextInput
                label="Billing Currency"
                value={form.defaultCurrency}
                onChange={(v) => setForm({ ...form, defaultCurrency: v })}
              />
              <TextInput
                label="Company Bank Account"
                value={form.defaultBankAccount}
                onChange={(v) => setForm({ ...form, defaultBankAccount: v })}
              />
              <TextInput
                label="Price List"
                value={form.defaultPriceList}
                onChange={(v) => setForm({ ...form, defaultPriceList: v })}
              />
              <TextInput
                label="Payment Terms Template"
                value={form.paymentTerms}
                onChange={(v) => setForm({ ...form, paymentTerms: v })}
              />
            </div>
          </FormSection>
        </>
      )}

      {activeTab === 'address' && (
        <FormSection title="Address & Contact">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/address')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200"
            >
              Manage Addresses
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200"
            >
              Manage Contacts
            </button>
          </div>
        </FormSection>
      )}

      {activeTab === 'accounting' && (
        <FormSection title="Internal Supplier & Default Accounts">
          <CheckboxInput
            label="Is Internal Supplier"
            checked={form.isInternalSupplier}
            onChange={(v) => setForm({ ...form, isInternalSupplier: v })}
          />
        </FormSection>
      )}

      {activeTab === 'tax' && (
        <FormSection title="Tax Details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput label="Tax ID" value={form.taxId} onChange={(v) => setForm({ ...form, taxId: v })} />
            <TextInput label="Tax Category" value={form.taxCategory} onChange={(v) => setForm({ ...form, taxCategory: v })} />
          </div>
        </FormSection>
      )}

      {activeTab === 'settings' && (
        <FormSection title="Supplier Settings & Blocking">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CheckboxInput
              label="Is Transporter"
              checked={form.isTransporter}
              onChange={(v) => setForm({ ...form, isTransporter: v })}
            />
            <CheckboxInput
              label="Allow purchase invoice creation without purchase order"
              checked={form.allowPurchaseInvoiceWithoutOrder}
              onChange={(v) => setForm({ ...form, allowPurchaseInvoiceWithoutOrder: v })}
            />
            <CheckboxInput
              label="Allow purchase invoice creation without purchase receipt"
              checked={form.allowPurchaseInvoiceWithoutReceipt}
              onChange={(v) => setForm({ ...form, allowPurchaseInvoiceWithoutReceipt: v })}
            />
            <CheckboxInput
              label="Disabled"
              checked={form.disabled}
              onChange={(v) => setForm({ ...form, disabled: v })}
            />
            <CheckboxInput
              label="Is Frozen"
              checked={form.isFrozen}
              onChange={(v) => setForm({ ...form, isFrozen: v })}
            />
            <CheckboxInput
              label="Block Supplier (On Hold)"
              checked={form.onHold}
              onChange={(v) => setForm({ ...form, onHold: v })}
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'portal' && (
        <FormSection title="Portal Users">
          <p className="text-xs text-slate-500">Tədarükçü portalı istifadəçiləri.</p>
        </FormSection>
      )}

      {activeTab === 'more' && (
        <FormSection title="Additional Info">
          <div className="space-y-4">
            <TextInput label="Website" value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                Supplier Details
              </label>
              <textarea
                rows={3}
                value={form.supplierDetails || ''}
                onChange={(e) => setForm({ ...form, supplierDetails: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700"
              />
            </div>
          </div>
        </FormSection>
      )}

      {activeTab === 'connections' && (
        <FormSection title="Connections">
          <p className="text-xs text-slate-500">Bu tədarükçüyə bağlı RFQ, Quotation, Purchase Order və Invoice-lar.</p>
        </FormSection>
      )}
    </DocFormLayout>
  );
};
