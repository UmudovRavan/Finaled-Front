import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface PremiumSelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: Array<string | SelectOption>;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const PremiumSelect: React.FC<PremiumSelectProps> = ({
  value = '',
  onValueChange,
  options,
  placeholder = 'Seçin...',
  disabled = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalized: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selected = normalized.find((o) => o.value === value);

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

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all duration-150 border ${
          open
            ? 'border-slate-400 dark:border-zinc-500 ring-2 ring-slate-900/5 dark:ring-white/10'
            : 'border-slate-200 dark:border-[#27272A] hover:border-slate-300 dark:hover:border-zinc-600'
        } bg-white dark:bg-[#18181B] text-slate-900 dark:text-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <span className={`truncate ${selected ? '' : 'text-slate-400 dark:text-zinc-500'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-slate-600 dark:text-zinc-200' : ''
          }`}
        />
      </button>

      {open && (
        <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 min-w-[180px] max-h-60 overflow-y-auto rounded-xl bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#2C2C2E] shadow-[0_14px_34px_-8px_rgba(0,0,0,0.32)] p-1 z-50">
          {normalized.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onValueChange?.(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition-colors ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white font-medium'
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100/70 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-slate-700 dark:text-zinc-200 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
