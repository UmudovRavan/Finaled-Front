import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buyingService } from '../api';
import {
  DocFormLayout,
  FormSection,
  ItemsTableEditor,
  TaxesTableEditor,
} from '../components/buying';
import { CheckboxInput, SelectInput, TextInput } from '../components/buying/FormFields';
import type { PurchaseOrderDto, SupplierDto } from '../types';
import { FieldWrapper } from '../components/buying/FormFields';
import { PremiumSelect } from '../components/common';
import { formatCurrency, toast } from '../utils';

const EMPTY_PO: Partial<PurchaseOrderDto> = {
  namingSeries: 'PUR-ORD-.YYYY.-',
  supplier: '',
  supplierName: '',
  orderConfirmationNo: '',
  transactionDate: new Date().toISOString().slice(0, 10),
  scheduleDate: new Date().toISOString().slice(0, 10),
  company: 'Altensor',
  isSubcontracted: false,
  currency: 'USD',
  priceList: 'Standard Buying',
  setWarehouse: '',
  status: 'Draft',
  taxCategory: '',
  taxesAndChargesTemplate: '',
  shippingRule: '',
  incoterm: '',
  disableRoundedTotal: false,
  items: [],
  taxes: [],
  paymentSchedule: [],
  terms: '',
};

export const PurchaseOrderFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<PurchaseOrderDto>>(EMPTY_PO);
  const [saving, setSaving] = useState(false);
  const [discountOn, setDiscountOn] = useState('Grand Total');
  const [discountPct, setDiscountPct] = useState(0);
  const [discountAmt, setDiscountAmt] = useState(0);
  const [connections, setConnections] = useState<any>(null);
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);

  useEffect(() => {
    buyingService.getSuppliers().then(setSuppliers).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getPurchaseOrderById(id)
        .then((data) => setForm(data))
        .catch(() => toast.error('Xəta', 'Purchase Order yüklənə bilmədi.'));
      buyingService
        .getConnections('Purchase Order', id)
        .then(setConnections)
        .catch(() => {});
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
        const created = await buyingService.createPurchaseOrder(payload);
        navigate(`/purchase-order/${created.id}`, { replace: true });
      } else if (id) {
        const updated = await buyingService.updatePurchaseOrder(id, payload);
        setForm(updated);
      }
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'address', label: 'Address & Contact' },
    { id: 'terms', label: 'Terms' },
    { id: 'more', label: 'More Info' },
    ...(isSubmitted ? [{ id: 'connections', label: 'Connections' }] : []),
  ];

  return (
    <DocFormLayout
      title={isNew ? 'New Purchase Order' : form.name || 'Purchase Order'}
      subtitle={form.supplierName || form.supplier || 'Tədarükçü sifarişi'}
      status={form.status || 'Draft'}
      onBack={() => navigate('/purchase-order')}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onSave={!isSubmitted ? handleSave : undefined}
      saving={saving}
      onSubmit={
        !isNew && form.status === 'Draft' && id
          ? async () => {
              await buyingService.submitPurchaseOrder(id);
              const refreshed = await buyingService.getPurchaseOrderById(id);
              setForm(refreshed);
            }
          : undefined
      }
      onCancelDoc={
        !isNew && isSubmitted && form.status !== 'Cancelled' && id
          ? async () => {
              await buyingService.cancelPurchaseOrder(id);
              const refreshed = await buyingService.getPurchaseOrderById(id);
              setForm(refreshed);
            }
          : undefined
      }
      getItemsOptions={
        !isSubmitted
          ? [
              { label: 'Product Bundle', onClick: () => toast.info('Product Bundle seçimi') },
              { label: 'Material Request', onClick: () => toast.info('Material Request seçimi') },
              { label: 'Supplier Quotation', onClick: () => toast.info('Supplier Quotation seçimi') },
            ]
          : []
      }
      toolsOptions={
        !isSubmitted
          ? [
              { label: 'Update Rate as per Last Purchase', onClick: () => toast.info('Qiymətlər son alışa uyğun yeniləndi') },
              { label: 'Link to Material Request', onClick: () => toast.info('Material Request ilə əlaqələndirildi') },
            ]
          : []
      }
      statusOptions={
        !isNew && isSubmitted && id
          ? [
              {
                label: form.status === 'On Hold' ? 'Resume' : 'Hold',
                onClick: async () => {
                  if (form.status === 'On Hold') await buyingService.resumePurchaseOrder(id);
                  else await buyingService.holdPurchaseOrder(id);
                  setForm(await buyingService.getPurchaseOrderById(id));
                },
              },
              {
                label: form.status === 'Closed' ? 'Reopen' : 'Close',
                onClick: async () => {
                  if (form.status === 'Closed') await buyingService.reopenPurchaseOrder(id);
                  else await buyingService.closePurchaseOrder(id);
                  setForm(await buyingService.getPurchaseOrderById(id));
                },
              },
            ]
          : []
      }
      createOptions={
        !isNew && isSubmitted && id
          ? [
              {
                label: 'Purchase Receipt',
                onClick: async () => {
                  await buyingService.makePurchaseReceiptFromPO(id);
                },
              },
              {
                label: 'Purchase Invoice',
                onClick: async () => {
                  await buyingService.makePurchaseInvoiceFromPO(id);
                },
              },
              { label: 'Payment', onClick: () => toast.info('Payment yaradılır...') },
              { label: 'Payment Request', onClick: () => toast.info('Payment Request yaradılır...') },
            ]
          : []
      }
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="Order Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SelectInput
                label="Series"
                required
                disabled={!!isSubmitted}
                value={form.namingSeries}
                onChange={(v) => setForm({ ...form, namingSeries: v })}
                options={['PUR-ORD-.YYYY.-']}
              />
              {suppliers.length > 0 ? (
                <FieldWrapper label="Supplier" required>
                  <PremiumSelect
                    disabled={!!isSubmitted}
                    value={form.supplierId || form.supplier || ''}
                    onValueChange={(val) => {
                      const found = suppliers.find((s) => s.id === val);
                      setForm({
                        ...form,
                        supplierId: val,
                        supplier: val,
                        supplierName: found?.supplierName || val,
                      });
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
                  placeholder="Supplier seçin"
                />
              )}
              <TextInput
                label="Order Confirmation No"
                disabled={!!isSubmitted}
                value={form.orderConfirmationNo}
                onChange={(v) => setForm({ ...form, orderConfirmationNo: v })}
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
                label="Required By"
                type="date"
                disabled={!!isSubmitted}
                value={form.scheduleDate}
                onChange={(v) => setForm({ ...form, scheduleDate: v })}
              />
              <TextInput
                label="Company"
                required
                disabled={!!isSubmitted}
                value={form.company}
                onChange={(v) => setForm({ ...form, company: v })}
              />
            </div>
            <div className="mt-4">
              <CheckboxInput
                label="Is Subcontracted"
                disabled={!!isSubmitted}
                checked={form.isSubcontracted}
                onChange={(v) => setForm({ ...form, isSubcontracted: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Currency and Price List" collapsible defaultOpen={false}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label="Currency"
                disabled={!!isSubmitted}
                value={form.currency}
                onChange={(v) => setForm({ ...form, currency: v })}
              />
              <TextInput
                label="Price List"
                disabled={!!isSubmitted}
                value={form.priceList}
                onChange={(v) => setForm({ ...form, priceList: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Items">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <TextInput
                label="Scan Barcode"
                disabled={!!isSubmitted}
                value=""
                onChange={() => {}}
                placeholder="Barkod oxudun..."
              />
              <TextInput
                label="Set Target Warehouse"
                disabled={!!isSubmitted}
                value={form.setWarehouse}
                onChange={(v) => setForm({ ...form, setWarehouse: v })}
                placeholder="Stores - Main"
              />
            </div>

            <ItemsTableEditor
              items={form.items || []}
              onChange={(items) => setForm({ ...form, items })}
              currency={form.currency || 'USD'}
              readOnly={!!isSubmitted}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 text-xs">
              <div>
                <span className="text-slate-500 dark:text-zinc-400">Total Quantity: </span>
                <span className="font-bold text-slate-900 dark:text-white">{totals.totalQty}</span>
              </div>
              <div className="sm:text-right">
                <span className="text-slate-500 dark:text-zinc-400">Total ({form.currency || 'USD'}): </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(totals.total, form.currency || '$')}
                </span>
              </div>
            </div>
          </FormSection>

          <FormSection title="Taxes and Charges">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <TextInput
                label="Tax Category"
                disabled={!!isSubmitted}
                value={form.taxCategory}
                onChange={(v) => setForm({ ...form, taxCategory: v })}
              />
              <TextInput
                label="Purchase Taxes and Charges Template"
                disabled={!!isSubmitted}
                value={form.taxesAndChargesTemplate}
                onChange={(v) => setForm({ ...form, taxesAndChargesTemplate: v })}
              />
              <TextInput
                label="Shipping Rule"
                disabled={!!isSubmitted}
                value={form.shippingRule}
                onChange={(v) => setForm({ ...form, shippingRule: v })}
              />
              <TextInput
                label="Incoterm"
                disabled={!!isSubmitted}
                value={form.incoterm}
                onChange={(v) => setForm({ ...form, incoterm: v })}
              />
            </div>

            <TaxesTableEditor
              taxes={form.taxes || []}
              netTotal={totals.total}
              onChange={(taxes) => setForm({ ...form, taxes })}
              currency={form.currency || 'USD'}
              readOnly={!!isSubmitted}
            />
          </FormSection>

          <FormSection title="Additional Discount" collapsible defaultOpen={false}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectInput
                label="Apply Additional Discount On"
                disabled={!!isSubmitted}
                value={discountOn}
                onChange={setDiscountOn}
                options={['Grand Total', 'Net Total']}
              />
              <TextInput
                label="Additional Discount Percentage"
                type="number"
                disabled={!!isSubmitted}
                value={discountPct}
                onChange={(v) => setDiscountPct(Number(v))}
              />
              <TextInput
                label="Additional Discount Amount"
                type="number"
                disabled={!!isSubmitted}
                value={discountAmt}
                onChange={(v) => setDiscountAmt(Number(v))}
              />
            </div>
          </FormSection>

          <FormSection title={`Totals (${form.currency || 'USD'})`}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                <p className="text-slate-500 dark:text-zinc-400">Total Taxes and Charges</p>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {formatCurrency(totals.totalTaxesAndCharges, form.currency || '$')}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                <p className="text-slate-500 dark:text-zinc-400">Grand Total</p>
                <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                  {formatCurrency(totals.grandTotal, form.currency || '$')}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex items-center">
                <CheckboxInput
                  label="Disable Rounded Total"
                  disabled={!!isSubmitted}
                  checked={form.disableRoundedTotal}
                  onChange={(v) => setForm({ ...form, disableRoundedTotal: v })}
                />
              </div>
            </div>
          </FormSection>
        </>
      )}

      {activeTab === 'address' && (
        <div className="space-y-4">
          <FormSection title="Supplier Address">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label="Supplier Address"
                value={form.supplierAddress}
                onChange={(v) => setForm({ ...form, supplierAddress: v })}
              />
              <TextInput
                label="Supplier Contact"
                value={form.contactPerson}
                onChange={(v) => setForm({ ...form, contactPerson: v })}
              />
            </div>
          </FormSection>
          <FormSection title="Shipping & Billing Address">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <TextInput
                label="Dispatch Address"
                value={form.dispatchAddress}
                onChange={(v) => setForm({ ...form, dispatchAddress: v })}
              />
              <TextInput
                label="Shipping Address"
                value={form.shippingAddress}
                onChange={(v) => setForm({ ...form, shippingAddress: v })}
              />
              <TextInput
                label="Company Billing Address"
                value={form.billingAddress}
                onChange={(v) => setForm({ ...form, billingAddress: v })}
              />
            </div>
          </FormSection>
        </div>
      )}

      {activeTab === 'terms' && (
        <div className="space-y-4">
          <FormSection title="Payment Terms">
            <TextInput
              label="Payment Terms Template"
              value={form.paymentTermsTemplate}
              onChange={(v) => setForm({ ...form, paymentTermsTemplate: v })}
            />
          </FormSection>
          <FormSection title="Terms & Conditions">
            <div className="space-y-4">
              <TextInput
                label="Terms Template"
                value={form.tcName}
                onChange={(v) => setForm({ ...form, tcName: v })}
              />
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                  Terms and Conditions
                </label>
                <textarea
                  rows={4}
                  value={form.terms || ''}
                  onChange={(e) => setForm({ ...form, terms: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </FormSection>
        </div>
      )}

      {activeTab === 'more' && (
        <FormSection title="Order Status & Additional Info">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <span className="text-slate-500 dark:text-zinc-400">% Billed: </span>
              <span className="font-bold">{form.perBilled ?? 0}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <span className="text-slate-500 dark:text-zinc-400">% Received: </span>
              <span className="font-bold">{form.perReceived ?? 0}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <span className="text-slate-500 dark:text-zinc-400">Status: </span>
              <span className="font-bold">{form.status}</span>
            </div>
          </div>
        </FormSection>
      )}

      {activeTab === 'connections' && (
        <FormSection title="Connected Documents">
          {connections ? (
            <pre className="text-xs text-slate-600 dark:text-zinc-300 overflow-x-auto">
              {JSON.stringify(connections, null, 2)}
            </pre>
          ) : (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Bu Purchase Order üzrə yaradılmış Purchase Receipt, Purchase Invoice və Payment qeydləri burada göstərilir.
            </p>
          )}
        </FormSection>
      )}
    </DocFormLayout>
  );
};
