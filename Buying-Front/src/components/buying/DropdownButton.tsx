import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface DropdownButtonProps {
  label: string;
  options: DropdownOption[];
  variant?: 'secondary' | 'primary';
  icon?: React.ReactNode;
}

export const DropdownButton: React.FC<DropdownButtonProps> = ({
  label,
  options,
  variant = 'secondary',
  icon,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  if (options.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 border ${
          variant === 'primary'
            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white hover:opacity-90'
            : 'bg-white dark:bg-[#18181B] hover:bg-slate-50 dark:hover:bg-[#27272A] text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-[#27272A]'
        }`}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="animate-dropdown-in absolute right-0 mt-1.5 w-56 rounded-xl bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#2C2C2E] shadow-[0_14px_34px_-8px_rgba(0,0,0,0.32)] p-1 z-50">
          {options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              disabled={opt.disabled}
              onClick={() => {
                setOpen(false);
                opt.onClick();
              }}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 ${
                opt.danger
                  ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10'
                  : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
