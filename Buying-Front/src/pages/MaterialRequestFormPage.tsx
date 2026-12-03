import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buyingService } from '../api';
import { DocFormLayout, FormSection, ItemsTableEditor } from '../components/buying';
import { SelectInput, TextInput } from '../components/buying/FormFields';
import type { MaterialRequestDto } from '../types';
import { toast } from '../utils';

export const MaterialRequestFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState<Partial<MaterialRequestDto>>({
    namingSeries: 'MAT-MR-.YYYY.-',
    materialRequestType: 'Purchase',
    company: 'Altensor',
    transactionDate: new Date().toISOString().slice(0, 10),
    scheduleDate: new Date().toISOString().slice(0, 10),
    setWarehouse: '',
    status: 'Draft',
    items: [],
    terms: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      buyingService
        .getMaterialRequestById(id)
        .then(setForm)
        .catch(() => toast.error('Xəta', 'Material Request yüklənə bilmədi.'));
    }
  }, [id, isNew]);

  const isSubmitted = form.status && form.status !== 'Draft';

  const handleSave = async () => {
    try {
      setSaving(true);
      if (isNew) {
        const created = await buyingService.createMaterialRequest(form);
        navigate(`/material-request/${created.id}`, { replace: true });
      } else if (id) {
        setForm(await buyingService.updateMaterialRequest(id, form));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DocFormLayout
      title={isNew ? 'New Material Request' : form.name || 'Material Request'}
      subtitle="Material tələbi"
      status={form.status || 'Draft'}
      onBack={() => navigate('/material-request')}
      tabs={[
        { id: 'details', label: 'Details' },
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
              await buyingService.submitMaterialRequest(id);
              setForm(await buyingService.getMaterialRequestById(id));
            }
          : undefined
      }
      onCancelDoc={
        !isNew && isSubmitted && form.status !== 'Cancelled' && id
          ? async () => {
              await buyingService.cancelMaterialRequest(id);
              setForm(await buyingService.getMaterialRequestById(id));
            }
          : undefined
      }
      createOptions={
        !isNew
          ? [
              { label: 'Purchase Order', onClick: () => navigate('/purchase-order/new') },
              { label: 'Request for Quotation', onClick: () => navigate('/request-for-quotation/new') },
              { label: 'Supplier Quotation', onClick: () => navigate('/supplier-quotation/new') },
            ]
          : []
      }
    >
      {activeTab === 'details' && (
        <>
          <FormSection title="Request Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SelectInput
                label="Series"
                required
                value={form.namingSeries}
                onChange={(v) => setForm({ ...form, namingSeries: v })}
                options={['MAT-MR-.YYYY.-']}
              />
              <SelectInput
                label="Purpose"
                required
                value={form.materialRequestType}
                onChange={(v) =>
                  setForm({ ...form, materialRequestType: v as MaterialRequestDto['materialRequestType'] })
                }
                options={['Purchase', 'Material Transfer', 'Material Issue', 'Manufacture', 'Customer Provided']}
              />
              <TextInput label="Company" required value={form.company} onChange={(v) => setForm({ ...form, company: v })} />
              <TextInput
                label="Transaction Date"
                type="date"
                required
                value={form.transactionDate}
                onChange={(v) => setForm({ ...form, transactionDate: v })}
              />
              <TextInput
                label="Required By"
                type="date"
                required
                value={form.scheduleDate}
                onChange={(v) => setForm({ ...form, scheduleDate: v })}
              />
              <TextInput
                label="Set Target Warehouse"
                value={form.setWarehouse}
                onChange={(v) => setForm({ ...form, setWarehouse: v })}
              />
            </div>
          </FormSection>

          <FormSection title="Items">
            <ItemsTableEditor
              items={form.items || []}
              onChange={(items) => setForm({ ...form, items })}
              showRate={false}
            />
          </FormSection>
        </>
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
        <FormSection title="Status">
          <p className="text-xs text-slate-500">Status: {form.status}</p>
        </FormSection>
      )}
    </DocFormLayout>
  );
};
