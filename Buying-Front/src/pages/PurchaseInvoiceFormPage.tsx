import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buyingService } from '../api';
import { DocFormLayout, FormSection, ItemsTableEditor, TaxesTableEditor } from '../components/buying';
import { CheckboxInput, FieldWrapper, SelectInput, TextInput } from '../components/buying/FormFields';
import { PremiumSelect } from '../components/common';
import type { PurchaseInvoiceDto, SupplierDto } from '../types';
import { formatCurrency, toast } from '../utils';

const EMPTY_PI: Partial<PurchaseInvoiceDto> = {
  namingSeries: 'ACC-PINV-.YYYY.-',
  supplier: '',
  supplierName: '',
  company: 'Altensor',
  postingDate: new Date().toISOString().slice(0, 10),
  postingTime: '12:00:00',
  setPostingTime: false,
  dueDate: '',
  isPaid: false,
  isReturn: false,
  applyTds: false,
  billNo: '',
  billDate: '',
  updateStock: false,
  setWarehouse: '',
  isSubcontracted: false,
  currency: 'USD',
  status: 'Draft',
  disableRoundedTotal: false,
  useCompanyRoundoffCostCenter: true,
  items: [],
  taxes: [],
  terms: '',
};

export const PurchaseInvoiceFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<PurchaseInvoiceDto>>(EMPTY_PI);
  const [saving, setSaving] = useState(false);
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);

  useEffect(() => {
    buyingService.getSuppliers().then(setSuppliers).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getPurchaseInvoiceById(id)
        .then(setForm)
        .catch(() => toast.error('Xəta', 'Purchase Invoice yüklənə bilmədi.'));
    }
  }, [id, isNew]);

  const totals = useMemo(() => {
    const items = form.items || [];
    const taxes = form.taxes || [];
    const total = items.reduce((s, r) => s + Number(r.amount || 0), 0);
    const totalTaxesAndCharges = taxes.reduce((s, r) => s + Number(r.taxAmount || 0), 0);
    const grandTotal = Number((total + totalTaxesAndCharges).toFixed(2));
    return { total, totalTaxesAndCharges, grandTotal };
  }, [form.items, form.taxes]);

  const isSubmitted = form.status && form.status !== 'Draft';

  const handleSave = async () => {
    if (!form.supplier) {
      toast.error('Məlumat natamamdır', 'Supplier sahəsi mütləqdir.');
      return;
    }
    try {
      setSaving(true);
      const payload = { ...form, ...totals };
      if (isNew) {
        const created = await buyingService.createPurchaseInvoice(payload);
        navigate(`/purchase-invoice/${created.id}`, { replace: true });
      } else if (id) {
        setForm(await buyingService.updatePurchaseInvoice(id, payload));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DocFormLayout
      title={isNew ? 'New Purchase Invoice' : form.name || 'Purchase Invoice'}
      subtitle={form.supplierName || form.supplier || 'Tədarükçü alış fakturası'}
      status={form.status || 'Draft'}
      onBack={() => navigate('/purchase-invoice')}
      tabs={[
        { id: 'details', label: 'Details' },
        { id: 'payments', label: 'Payments' },
        { id: 'address', label: 'Address & Contact' },
        { id: 'terms', label: 'Terms' },
        { id: 'more', label: 'More Info' },
        ...(isSubmitted ? [{ id: 'connections', label: 'Connections' }] : []),
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onSave={!isSubmitted ? handleSave : undefined}
      saving={saving}
      onSubmit={
        !isNew && form.status === 'Draft' && id
          ? async () => {
              await buyingService.submitPurchaseInvoice(id);
              setForm(await buyingService.getPurchaseInvoiceById(id));
            }
          : undefined
      }
      onCancelDoc={
        !isNew && isSubmitted && form.status !== 'Cancelled' && id
          ? async () => {
              await buyingService.cancelPurchaseInvoice(id);
              setForm(await buyingService.getPurchaseInvoiceById(id));
            }
          : undefined
      }
      getItemsOptions={
        !isSubmitted
          ? [
              { label: 'Purchase Order', onClick: () => toast.info('Purchase Order seçimi') },
              { label: 'Purchase Receipt', onClick: () => toast.info('Purchase Receipt seçimi') },
            ]
          : []
      }
      createOptions={
        isSubmitted
          ? [
              { label: 'Landed Cost Voucher', onClick: () => toast.info('Landed Cost Voucher') },
              { label: 'Block Invoice', onClick: () => toast.info('Invoice bloklandı') },
              { label: 'Payment', onClick: () => toast.info('Payment') },
              { label: 'Return / Debit Note', onClick: () => toast.info('Debit Note') },
              { label: 'Payment Request', onClick: () => toast.info('Payment Request') },
            ]
          : []
      }
      viewOptions={
        isSubmitted
          ? [
              { label: 'Accounting Ledger', onClick: () => toast.info('Accounting Ledger') },
              { label: 'Stock Ledger', onClick: () => toast.info('Stock Ledger') },
            ]
          : []
      }
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="Invoice Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SelectInput
                label="Series"
                required
                value={form.namingSeries}
                onChange={(v) => setForm({ ...form, namingSeries: v })}
                options={['ACC-PINV-.YYYY.-', 'ACC-PINV-RET-.YYYY.-']}
              />
              {suppliers.length > 0 ? (
                <FieldWrapper label="Supplier" required>
                  <PremiumSelect
                    disabled={!!isSubmitted}
                    value={form.supplier || ''}
                    onValueChange={(val) => {
                      const found = suppliers.find((s) => s.id === val);
                      setForm({ ...form, supplier: val, supplierName: found?.supplierName || val });
                    }}
                    options={suppliers.map((s) => ({
                      value: s.id,
                      label: s.supplierName || s.name,
                    }))}
                    placeholder="Supplier seçin..."
                  />
                </FieldWrapper>
              ) : (
                <TextInput
                  label="Supplier"
                  required
                  value={form.supplier}
                  onChange={(v) => setForm({ ...form, supplier: v, supplierName: v })}
                />
              )}
              <TextInput
                label="Company"
                required
                value={form.company}
                onChange={(v) => setForm({ ...form, company: v })}
              />
              <TextInput
                label="Posting Date"
                type="date"
                required
                value={form.postingDate}
                onChange={(v) => setForm({ ...form, postingDate: v })}
              />
              <TextInput
                label="Due Date"
                type="date"
                value={form.dueDate}
                onChange={(v) => setForm({ ...form, dueDate: v })}
              />
              <TextInput
                label="Supplier Invoice No"
                value={form.billNo}
                onChange={(v) => setForm({ ...form, billNo: v })}
              />
            </div>
            <div className="flex flex-wrap gap-6 mt-4">
              <CheckboxInput
                label="Is Paid"
                checked={form.isPaid}
                onChange={(v) => setForm({ ...form, isPaid: v })}
              />
              <CheckboxInput
                label="Is Return (Debit Note)"
                checked={form.isReturn}
                onChange={(v) => setForm({ ...form, isReturn: v })}
              />
              <CheckboxInput
                label="Consider for Tax Withholding"
                checked={form.applyTds}
                onChange={(v) => setForm({ ...form, applyTds: v })}
              />
              <CheckboxInput
                label="Update Stock"
                checked={form.updateStock}
                onChange={(v) => setForm({ ...form, updateStock: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Items">
            <ItemsTableEditor
              items={form.items || []}
              onChange={(items) => setForm({ ...form, items })}
              showRequiredBy={false}
              currency={form.currency || 'USD'}
              readOnly={!!isSubmitted}
            />
          </FormSection>

          <FormSection title="Taxes and Charges">
            <TaxesTableEditor
              taxes={form.taxes || []}
              netTotal={totals.total}
              onChange={(taxes) => setForm({ ...form, taxes })}
              currency={form.currency || 'USD'}
              readOnly={!!isSubmitted}
            />
            <div className="mt-4 text-right text-xs">
              <span className="text-slate-500 dark:text-zinc-400">Grand Total: </span>
              <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(totals.grandTotal, form.currency || '$')}
              </span>
            </div>
          </FormSection>
        </>
      )}

      {activeTab === 'payments' && (
        <FormSection title="Advance Payments & Write Off">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <span className="text-slate-500">Total Advance: </span>
              <span className="font-bold">{formatCurrency(form.totalAdvance || 0, '$')}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <span className="text-slate-500">Outstanding Amount: </span>
              <span className="font-bold">{formatCurrency(form.outstandingAmount ?? totals.grandTotal, '$')}</span>
            </div>
          </div>
        </FormSection>
      )}

      {activeTab === 'address' && (
        <FormSection title="Address & Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput label="Supplier Address" value={form.supplierAddress} onChange={(v) => setForm({ ...form, supplierAddress: v })} />
            <TextInput label="Billing Address" value={form.billingAddress} onChange={(v) => setForm({ ...form, billingAddress: v })} />
          </div>
        </FormSection>
      )}

      {activeTab === 'terms' && (
        <FormSection title="Terms & Conditions">
          <textarea
            rows={4}
            value={form.terms || ''}
            onChange={(e) => setForm({ ...form, terms: e.target.value })}
            className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700"
          />
        </FormSection>
      )}

      {activeTab === 'more' && (
        <FormSection title="Additional Info">
          <p className="text-xs text-slate-500">Status: {form.status}</p>
        </FormSection>
      )}

      {activeTab === 'connections' && (
        <FormSection title="Connections">
          <p className="text-xs text-slate-500">Bağlı Payment Entry və Landed Cost Voucher sənədləri.</p>
        </FormSection>
      )}
    </DocFormLayout>
  );
};
