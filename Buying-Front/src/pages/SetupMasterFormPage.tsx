import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { buyingService } from '../api';
import { CheckboxInput, SelectInput, TextInput } from '../components/buying/FormFields';
import { Badge } from '../components/common';
import type { SetupMasterConfig } from './SetupMasterPage';
import { toast } from '../utils';

export const SetupMasterFormPage: React.FC<{ config: SetupMasterConfig }> = ({ config }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [formState, setFormState] = useState<Record<string, any>>(() => {
    const init: Record<string, any> = { countries: [] };
    config.fields.forEach((f) => {
      if (f.defaultValue !== undefined) init[f.key] = f.defaultValue;
    });
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(isNew);

  useEffect(() => {
    if (!isNew && id) {
      const fetchDetail =
        config.endpoint === 'setup/item-prices'
          ? buyingService
              .listSetupResource(config.endpoint)
              .then((list) => list.find((r) => String(r.id) === String(id)))
          : buyingService.getSetupResourceById(config.endpoint, id);

      fetchDetail
        .then((found) => {
          if (found) {
            setFormState({ countries: [], ...found });
            setDirty(false);
          }
        })
        .catch(() => {});
    }
  }, [config.endpoint, id, isNew]);

  const updateField = (key: string, value: any) => {
    setDirty(true);
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    for (const f of config.fields) {
      if (f.required && !formState[f.key]) {
        toast.error('Məlumat natamamdır', `${f.label} sahəsi mütləqdir.`);
        return;
      }
    }
    try {
      setSaving(true);
      if (isNew) {
        const created = await buyingService.createSetupResource(config.endpoint, formState);
        setDirty(false);
        navigate(`${config.basePath}/${created.id}`, { replace: true });
      } else if (id) {
        const updated = await buyingService.updateSetupResource(config.endpoint, id, formState);
        setFormState({ countries: [], ...updated });
        setDirty(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isNew || !id) return;
    await buyingService.deleteSetupResource(config.endpoint, id);
    navigate(config.basePath, { replace: true });
  };

  const checkboxFields = config.fields.filter((f) => f.type === 'checkbox');
  const mainFields = config.fields.filter((f) => f.type !== 'checkbox');

  const topCheckbox = checkboxFields.find((f) => f.key === 'enabled');
  const otherCheckboxes = checkboxFields.filter((f) => f.key !== 'enabled');

  const countries: Array<{ country: string }> = Array.isArray(formState.countries)
    ? formState.countries
    : [];

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {/* Frappe-style Form Top Bar matching screenshot 1 & Stock-Frontend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#27272A]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(config.basePath)}
            className="p-1.5 rounded-lg bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] text-slate-600 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {isNew ? `New ${config.title}` : formState.name || config.title}
            </h2>
            {dirty ? (
              <Badge variant="warning" size="sm">
                Not Saved
              </Badge>
            ) : (
              <Badge variant={formState.enabled === false ? 'neutral' : 'success'} size="sm">
                {formState.enabled === false ? 'Disabled' : 'Saved'}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {config.topActionLabel && config.topActionPath && (
            <button
              type="button"
              onClick={() => navigate(config.topActionPath!)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#27272A] transition-colors"
            >
              {config.topActionLabel}
            </button>
          )}
          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        {topCheckbox && (
          <div className="pb-2">
            <CheckboxInput
              label={topCheckbox.label}
              checked={Boolean(formState[topCheckbox.key])}
              onChange={(v) => updateField(topCheckbox.key, v)}
            />
          </div>
        )}

        <div className={config.hasCountriesTable ? 'grid grid-cols-1 lg:grid-cols-2 gap-8' : 'space-y-4'}>
          {/* Left / Main Fields */}
          <div className={config.hasCountriesTable ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
            {mainFields.map((f) => {
              if (f.type === 'select') {
                return (
                  <SelectInput
                    key={f.key}
                    label={f.label}
                    required={f.required}
                    value={formState[f.key] ?? ''}
                    onChange={(v) => updateField(f.key, v)}
                    options={f.options || []}
                  />
                );
              }
              if (f.type === 'textarea') {
                return (
                  <div key={f.key} className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                      {f.label}
                    </label>
                    <textarea
                      rows={4}
                      value={formState[f.key] ?? ''}
                      onChange={(e) => updateField(f.key, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-[#27272A] text-slate-900 dark:text-white focus:outline-none focus:border-slate-400"
                    />
                  </div>
                );
              }
              return (
                <TextInput
                  key={f.key}
                  label={f.label}
                  type={(f.type as 'text' | 'number' | 'email') || 'text'}
                  required={f.required}
                  value={formState[f.key] ?? ''}
                  onChange={(v) => updateField(f.key, f.type === 'number' ? Number(v) : v)}
                />
              );
            })}

            {otherCheckboxes.length > 0 && (
              <div className="sm:col-span-2 flex flex-col gap-2.5 pt-2">
                {otherCheckboxes.map((cb) => (
                  <CheckboxInput
                    key={cb.key}
                    label={cb.label}
                    checked={Boolean(formState[cb.key])}
                    onChange={(v) => updateField(cb.key, v)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Applicable for Countries (Frappe Price List exact layout) */}
          {config.hasCountriesTable && (
            <div className="space-y-3">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                Applicable for Countries
              </label>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#27272A]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-[#27272A] text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                      <th className="w-10 px-3 py-2">#</th>
                      <th className="px-3 py-2">
                        Country <span className="text-rose-500">*</span>
                      </th>
                      <th className="w-10 px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">
                    {countries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-6 text-center text-xs text-slate-400 dark:text-zinc-500"
                        >
                          No rows
                        </td>
                      </tr>
                    ) : (
                      countries.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.country}
                              placeholder="Azerbaijan"
                              onChange={(e) => {
                                const next = [...countries];
                                next[idx] = { country: e.target.value };
                                updateField('countries', next);
                              }}
                              className="w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-[#27272A] text-slate-900 dark:text-white focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateField(
                                  'countries',
                                  countries.filter((_, i) => i !== idx)
                                )
                              }
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                onClick={() => updateField('countries', [...countries, { country: '' }])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#27272A] hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add row</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
};
