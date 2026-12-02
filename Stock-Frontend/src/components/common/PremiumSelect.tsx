import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOptionItem {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropInSelectProps {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  options?: Array<string | SelectOptionItem>;
  children?: React.ReactNode;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  title?: string;
  className?: string;
}

function extractOptionsFromChildren(children: React.ReactNode): SelectOptionItem[] {
  const list: SelectOptionItem[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      list.push(...extractOptionsFromChildren((child.props as any).children));
      return;
    }
    if (child.type === 'option') {
      const props = child.props as { value?: string | number; disabled?: boolean; children?: React.ReactNode };
      const label =
        typeof props.children === 'string' || typeof props.children === 'number'
          ? String(props.children)
          : Array.isArray(props.children)
          ? props.children.map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join('')
          : String(props.value ?? '');
      const val = props.value !== undefined ? String(props.value) : label;
      list.push({ value: val, label, disabled: props.disabled });
    } else if (child.type === 'optgroup') {
      list.push(...extractOptionsFromChildren((child.props as any).children));
    }
  });
  return list;
}

export const Select: React.FC<DropInSelectProps> = ({
  value,
  defaultValue,
  onChange,
  onValueChange,
  options,
  children,
  placeholder = 'Select...',
  disabled = false,
  name,
  id,
  title,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [internalVal, setInternalVal] = useState<string>(
    defaultValue !== undefined ? String(defaultValue) : ''
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const currentVal = value !== undefined ? String(value) : internalVal;

  const items = useMemo<SelectOptionItem[]>(() => {
    if (options && options.length > 0) {
      return options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
    }
    return extractOptionsFromChildren(children);
  }, [options, children]);

  const selected = items.find((i) => i.value === currentVal) || items[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSelect = (nextVal: string) => {
    setInternalVal(nextVal);
    onValueChange?.(nextVal);
    if (onChange) {
      const syntheticEvent = {
        target: { value: nextVal, name: name || '', id: id || '' },
        currentTarget: { value: nextVal, name: name || '', id: id || '' },
      } as unknown as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className.includes('w-full') ? 'w-full' : ''}`} title={title}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={`flex items-center justify-between gap-2 text-left transition-all duration-150 ${
          className ||
          'w-full px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] text-slate-900 dark:text-zinc-100'
        } ${open ? 'ring-2 ring-slate-900/5 dark:ring-white/10' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-slate-700 dark:text-zinc-200' : ''
          }`}
        />
      </button>

      {open && (
        <div
          style={{
            animation: 'dropdownPopIn 0.18s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            transformOrigin: 'top center',
          }}
          className="absolute left-0 right-0 mt-1.5 min-w-[180px] max-h-60 overflow-y-auto rounded-xl bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#2C2C2E] shadow-[0_14px_34px_-8px_rgba(0,0,0,0.32)] p-1 z-[70]"
        >
          {items.map((opt, idx) => {
            const isSelected = opt.value === currentVal;
            return (
              <button
                key={`${opt.value}-${idx}`}
                type="button"
                disabled={opt.disabled}
                onClick={() => handleSelect(opt.value)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition-colors disabled:opacity-40 ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white font-medium'
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100/70 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-slate-700 dark:text-zinc-200 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
