import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buyingService } from '../api';
import { DocFormLayout, FormSection, ItemsTableEditor, TaxesTableEditor } from '../components/buying';
import { CheckboxInput, FieldWrapper, SelectInput, TextInput } from '../components/buying/FormFields';
import { PremiumSelect } from '../components/common';
import type { SupplierDto, SupplierQuotationDto } from '../types';
import { formatCurrency, toast } from '../utils';

const EMPTY_SQ: Partial<SupplierQuotationDto> = {
  namingSeries: 'PUR-SQTN-.YYYY.-',
  supplier: '',
  supplierName: '',
  company: 'Altensor',
  status: 'Draft',
  transactionDate: new Date().toISOString().slice(0, 10),
  validTill: '',
  quotationNumber: '',
  currency: 'USD',
  priceList: 'Standard Buying',
  disableRoundedTotal: false,
  items: [],
  taxes: [],
  terms: '',
};

export const SupplierQuotationFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<SupplierQuotationDto>>(EMPTY_SQ);
  const [saving, setSaving] = useState(false);
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);

  useEffect(() => {
    buyingService.getSuppliers().then(setSuppliers).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getSupplierQuotationById(id)
        .then((data) => setForm(data))
        .catch(() => toast.error('Xəta', 'Supplier Quotation yüklənə bilmədi.'));
    }
  }, [id, isNew]);

  const totals = useMemo(() => {
    const items = form.items || [];
    const taxes = form.taxes || [];
    const totalQty = items.reduce((s, r) => s + Number(r.qty || 0), 0);
    const total = items.reduce((s, r) => s + Number(r.amount || 0), 0);
    const totalTaxesAndCharges = taxes.reduce((s, r) => s + Number(r.taxAmount || 0), 0);
    const grandTotal = Number((total + totalTaxesAndCharges).toFixed(2));
    return { totalQty, total, totalTaxesAndCharges, grandTotal };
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
        const created = await buyingService.createSupplierQuotation(payload);
        navigate(`/supplier-quotation/${created.id}`, { replace: true });
      } else if (id) {
        setForm(await buyingService.updateSupplierQuotation(id, payload));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DocFormLayout
      title={isNew ? 'New Supplier Quotation' : form.name || 'Supplier Quotation'}
      subtitle={form.supplierName || form.supplier || 'Tədarükçü təklifi'}
      status={form.status || 'Draft'}
      onBack={() => navigate('/supplier-quotation')}
      tabs={[
        { id: 'details', label: 'Details' },
        { id: 'address', label: 'Address & Contact' },
        { id: 'terms', label: 'Terms' },
        { id: 'more', label: 'More Info' },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onSave={!isSubmitted ? handleSave : undefined}
      saving={saving}
      onSubmit={
        !isNew && form.status === 'Draft' && id
          ? async () => {
              await buyingService.submitSupplierQuotation(id);
              setForm(await buyingService.getSupplierQuotationById(id));
            }
          : undefined
      }
      onCancelDoc={
        !isNew && isSubmitted && form.status !== 'Cancelled' && id
          ? async () => {
              await buyingService.cancelSupplierQuotation(id);
              setForm(await buyingService.getSupplierQuotationById(id));
            }
          : undefined
      }
      getItemsOptions={
        !isSubmitted
          ? [
              { label: 'Material Request', onClick: () => toast.info('Material Request seçimi') },
              { label: 'Request for Quotation', onClick: () => toast.info('RFQ seçimi') },
            ]
          : []
      }
      toolsOptions={
        !isSubmitted
          ? [{ label: 'Link to Material Requests', onClick: () => toast.info('Material Request ilə əlaqələndirildi') }]
          : []
      }
      createOptions={
        !isNew && isSubmitted && id
          ? [
              {
                label: 'Purchase Order',
                onClick: async () => {
                  const res = await buyingService.makePurchaseOrderFromQuotation(id);
                  if (res?.id) navigate(`/purchase-order/${res.id}`);
                },
              },
            ]
          : []
      }
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="Quotation Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SelectInput
                label="Series"
                required
                disabled={!!isSubmitted}
                value={form.namingSeries}
                onChange={(v) => setForm({ ...form, namingSeries: v })}
                options={['PUR-SQTN-.YYYY.-']}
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
                  disabled={!!isSubmitted}
                  value={form.supplier}
                  onChange={(v) => setForm({ ...form, supplier: v, supplierName: v })}
                />
              )}
              <TextInput
                label="Company"
                required
                disabled={!!isSubmitted}
                value={form.company}
                onChange={(v) => setForm({ ...form, company: v })}
              />
              <TextInput
                label="Date"
                type="date"
                required
                disabled={!!isSubmitted}
                value={form.transactionDate}
                onChange={(v) => setForm({ ...form, transactionDate: v })}
              />
              <TextInput
                label="Valid Till"
                type="date"
                disabled={!!isSubmitted}
                value={form.validTill}
                onChange={(v) => setForm({ ...form, validTill: v })}
              />
              <TextInput
                label="Quotation Number"
                disabled={!!isSubmitted}
                value={form.quotationNumber}
                onChange={(v) => setForm({ ...form, quotationNumber: v })}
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
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs">
              <CheckboxInput
                label="Disable Rounded Total"
                checked={form.disableRoundedTotal}
                onChange={(v) => setForm({ ...form, disableRoundedTotal: v })}
              />
              <div className="text-right">
                <span className="text-slate-500 dark:text-zinc-400">Grand Total: </span>
                <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(totals.grandTotal, form.currency || '$')}
                </span>
              </div>
            </div>
          </FormSection>
        </>
      )}

      {activeTab === 'address' && (
        <FormSection title="Address & Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput
              label="Supplier Address"
              value={form.supplierAddress}
              onChange={(v) => setForm({ ...form, supplierAddress: v })}
            />
            <TextInput
              label="Contact Person"
              value={form.contactPerson}
              onChange={(v) => setForm({ ...form, contactPerson: v })}
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'terms' && (
        <FormSection title="Terms & Conditions">
          <div className="space-y-4">
            <TextInput
              label="Terms Template"
              value={form.tcName}
              onChange={(v) => setForm({ ...form, tcName: v })}
            />
            <textarea
              rows={4}
              value={form.terms || ''}
              onChange={(e) => setForm({ ...form, terms: e.target.value })}
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white"
            />
          </div>
        </FormSection>
      )}

      {activeTab === 'more' && (
        <FormSection title="Printing Settings & Additional Info">
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Status: <span className="font-semibold text-slate-900 dark:text-white">{form.status}</span>
          </p>
        </FormSection>
      )}
    </DocFormLayout>
  );
};
