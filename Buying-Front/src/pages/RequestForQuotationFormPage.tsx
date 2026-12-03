import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { buyingService } from '../api';
import { DocFormLayout, FormSection, ItemsTableEditor } from '../components/buying';
import { CheckboxInput, SelectInput, TextInput } from '../components/buying/FormFields';
import { PremiumSelect } from '../components/common';
import type { RequestForQuotationDto, SupplierDto } from '../types';
import { toast } from '../utils';

const EMPTY_RFQ: Partial<RequestForQuotationDto> = {
  namingSeries: 'PUR-RFQ-.YYYY.-',
  company: 'Altensor',
  transactionDate: new Date().toISOString().slice(0, 10),
  scheduleDate: new Date().toISOString().slice(0, 10),
  status: 'Draft',
  suppliers: [],
  items: [],
  emailTemplate: '',
  sendAttachedFiles: true,
  sendDocumentPrint: false,
  subject: 'Request for Quotation',
  messageForSupplier: 'Please submit your best quotation for the attached items.',
  billingAddress: '',
  shippingAddress: '',
};

export const RequestForQuotationFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<RequestForQuotationDto>>(EMPTY_RFQ);
  const [saving, setSaving] = useState(false);
  const [suppliersList, setSuppliersList] = useState<SupplierDto[]>([]);

  useEffect(() => {
    buyingService.getSuppliers().then(setSuppliersList).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getRfqById(id)
        .then((data) => setForm(data))
        .catch(() => toast.error('Xəta', 'RFQ yüklənə bilmədi.'));
    }
  }, [id, isNew]);

  const isSubmitted = form.status && form.status !== 'Draft';

  const handleSave = async () => {
    try {
      setSaving(true);
      if (isNew) {
        const created = await buyingService.createRfq(form);
        navigate(`/request-for-quotation/${created.id}`, { replace: true });
      } else if (id) {
        setForm(await buyingService.updateRfq(id, form));
      }
    } finally {
      setSaving(false);
    }
  };

  const addSupplierRow = () => {
    setForm((prev) => ({
      ...prev,
      suppliers: [...(prev.suppliers || []), { supplier: '', contact: '', emailId: '', sendEmail: true }],
    }));
  };

  return (
    <DocFormLayout
      title={isNew ? 'New Request for Quotation' : form.name || 'Request for Quotation'}
      subtitle="Tədarükçülərə qiymət sorğusu"
      status={form.status || 'Draft'}
      onBack={() => navigate('/request-for-quotation')}
      tabs={[
        { id: 'details', label: 'Details' },
        { id: 'address', label: 'Address & Contact' },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onSave={!isSubmitted ? handleSave : undefined}
      saving={saving}
      onSubmit={
        !isNew && form.status === 'Draft' && id
          ? async () => {
              await buyingService.submitRfq(id);
              setForm(await buyingService.getRfqById(id));
            }
          : undefined
      }
      onCancelDoc={
        !isNew && isSubmitted && form.status !== 'Cancelled' && id
          ? async () => {
              await buyingService.cancelRfq(id);
              setForm(await buyingService.getRfqById(id));
            }
          : undefined
      }
      getItemsOptions={[
        { label: 'Material Request', onClick: () => toast.info('Material Request seçimi') },
        { label: 'Opportunity', onClick: () => toast.info('Opportunity seçimi') },
        { label: 'Possible Supplier', onClick: () => toast.info('Possible Supplier seçimi') },
      ]}
      toolsOptions={[
        { label: 'Link to Material Requests', onClick: () => toast.info('Material Request ilə əlaqələndirildi') },
        { label: 'Get Suppliers', onClick: () => toast.info('Tədarükçülər yükləndi') },
        ...(!isNew && id
          ? [{ label: 'Send Supplier Emails', onClick: () => buyingService.sendRfqEmails(id) }]
          : []),
      ]}
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="RFQ Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <SelectInput
                label="Series"
                required
                disabled={!!isSubmitted}
                value={form.namingSeries}
                onChange={(v) => setForm({ ...form, namingSeries: v })}
                options={['PUR-RFQ-.YYYY.-']}
              />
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
                label="Required Date"
                type="date"
                disabled={!!isSubmitted}
                value={form.scheduleDate}
                onChange={(v) => setForm({ ...form, scheduleDate: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Suppliers">
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800 mb-3">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold uppercase text-slate-500">
                    <th className="px-3 py-2">Supplier *</th>
                    <th className="px-3 py-2">Contact</th>
                    <th className="px-3 py-2">Email ID</th>
                    <th className="px-3 py-2">Send Email</th>
                    {!isSubmitted && <th className="px-3 py-2 w-10" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {(form.suppliers || []).map((s, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 min-w-[190px]">
                        {suppliersList.length > 0 ? (
                          <PremiumSelect
                            disabled={!!isSubmitted}
                            value={s.supplier}
                            onValueChange={(val) => {
                              const found = suppliersList.find((x) => x.id === val);
                              const next = [...(form.suppliers || [])];
                              next[idx] = {
                                ...next[idx],
                                supplier: val,
                                supplierName: found?.supplierName || val,
                                emailId: next[idx].emailId || found?.emailId || '',
                              };
                              setForm({ ...form, suppliers: next });
                            }}
                            options={suppliersList.map((x) => ({
                              value: x.id,
                              label: x.supplierName || x.name,
                            }))}
                            placeholder="Supplier seçin..."
                          />
                        ) : (
                          <input
                            type="text"
                            disabled={!!isSubmitted}
                            value={s.supplier}
                            onChange={(e) => {
                              const next = [...(form.suppliers || [])];
                              next[idx] = { ...next[idx], supplier: e.target.value };
                              setForm({ ...form, suppliers: next });
                            }}
                            className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700"
                          />
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          disabled={!!isSubmitted}
                          value={s.contact || ''}
                          onChange={(e) => {
                            const next = [...(form.suppliers || [])];
                            next[idx] = { ...next[idx], contact: e.target.value };
                            setForm({ ...form, suppliers: next });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="email"
                          disabled={!!isSubmitted}
                          value={s.emailId || ''}
                          onChange={(e) => {
                            const next = [...(form.suppliers || [])];
                            next[idx] = { ...next[idx], emailId: e.target.value };
                            setForm({ ...form, suppliers: next });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          disabled={!!isSubmitted}
                          checked={s.sendEmail}
                          onChange={(e) => {
                            const next = [...(form.suppliers || [])];
                            next[idx] = { ...next[idx], sendEmail: e.target.checked };
                            setForm({ ...form, suppliers: next });
                          }}
                        />
                      </td>
                      {!isSubmitted && (
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                suppliers: (form.suppliers || []).filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!isSubmitted && (
              <button
                type="button"
                onClick={addSupplierRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Supplier</span>
              </button>
            )}
          </FormSection>

          <FormSection title="Items">
            <ItemsTableEditor
              items={form.items || []}
              onChange={(items) => setForm({ ...form, items })}
              showRate={false}
              readOnly={!!isSubmitted}
            />
          </FormSection>

          <FormSection title="Email Details" collapsible defaultOpen>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <TextInput
                label="Email Template"
                value={form.emailTemplate}
                onChange={(v) => setForm({ ...form, emailTemplate: v })}
              />
              <TextInput
                label="Subject"
                required
                value={form.subject}
                onChange={(v) => setForm({ ...form, subject: v })}
              />
            </div>
            <div className="flex flex-wrap gap-6 mb-4">
              <CheckboxInput
                label="Send Attached Files"
                checked={form.sendAttachedFiles}
                onChange={(v) => setForm({ ...form, sendAttachedFiles: v })}
              />
              <CheckboxInput
                label="Send Document Print"
                checked={form.sendDocumentPrint}
                onChange={(v) => setForm({ ...form, sendDocumentPrint: v })}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                Message for Supplier *
              </label>
              <textarea
                rows={4}
                value={form.messageForSupplier || ''}
                onChange={(e) => setForm({ ...form, messageForSupplier: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white"
              />
            </div>
          </FormSection>
        </>
      )}

      {activeTab === 'address' && (
        <FormSection title="Address & Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput
              label="Company Billing Address"
              value={form.billingAddress}
              onChange={(v) => setForm({ ...form, billingAddress: v })}
            />
            <TextInput
              label="Company Shipping Address"
              value={form.shippingAddress}
              onChange={(v) => setForm({ ...form, shippingAddress: v })}
            />
          </div>
        </FormSection>
      )}
    </DocFormLayout>
  );
};
