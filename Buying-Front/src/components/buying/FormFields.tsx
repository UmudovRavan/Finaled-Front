import React from 'react';
import { PremiumSelect } from '../common';

interface FieldWrapperProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({ label, required, children }) => (
  <div>
    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
      {label}
      {required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

export const inputClass =
  'w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 disabled:opacity-60';

export const TextInput: React.FC<{
  label: string;
  value?: string | number;
  onChange: (v: string) => void;
  type?: 'text' | 'date' | 'time' | 'number' | 'email';
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}> = ({ label, value = '', onChange, type = 'text', required, placeholder, disabled }) => (
  <FieldWrapper label={label} required={required}>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={inputClass}
    />
  </FieldWrapper>
);

export const SelectInput: React.FC<{
  label: string;
  value?: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
  disabled?: boolean;
}> = ({ label, value = '', onChange, options, required, disabled }) => (
  <FieldWrapper label={label} required={required}>
    <PremiumSelect
      value={value}
      onValueChange={onChange}
      options={options}
      disabled={disabled}
    />
  </FieldWrapper>
);

export const CheckboxInput: React.FC<{
  label: string;
  checked?: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}> = ({ label, checked = false, onChange, disabled }) => (
  <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer select-none">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
      className="rounded border-slate-300 dark:border-zinc-700 text-indigo-600 focus:ring-indigo-500"
    />
    <span>{label}</span>
  </label>
);
