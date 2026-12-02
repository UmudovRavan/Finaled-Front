export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  duration?: number;
}

type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();

function emit(variant: ToastVariant, title: string, message?: string, duration?: number) {
  const item: ToastItem = {
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    variant,
    title,
    message,
    duration: duration ?? (variant === 'error' ? 5000 : 3500),
  };
  listeners.forEach((listener) => listener(item));
}

export const toast = {
  success(title: string, message?: string, duration?: number) {
    emit('success', title, message, duration);
  },
  error(title: string, message?: string, duration?: number) {
    emit('error', title, message, duration);
  },
  info(title: string, message?: string, duration?: number) {
    emit('info', title, message, duration);
  },
  subscribe(listener: ToastListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

const RESOURCE_LABELS: Array<[string, string]> = [
  ['purchase-orders', 'Purchase Order'],
  ['purchase-receipts', 'Purchase Receipt'],
  ['purchase-invoices', 'Purchase Invoice'],
  ['material-requests', 'Material Request'],
  ['request-for-quotations', 'Request for Quotation'],
  ['supplier-quotations', 'Supplier Quotation'],
  ['suppliers', 'Supplier'],
  ['supplier-groups', 'Supplier Group'],
  ['buying-settings', 'Buying Settings'],
  ['settings', 'Settings'],
];

function resolveResourceLabel(url?: string): string {
  if (!url) return 'Məlumat';
  const clean = url.split('?')[0].toLowerCase();
  for (const [key, label] of RESOURCE_LABELS) {
    if (clean.includes(key)) {
      return label;
    }
  }
  return 'Məlumat';
}

export function notifyApiMutationSuccess(method?: string, url?: string): void {
  const m = (method || '').toLowerCase();
  if (!['post', 'put', 'patch', 'delete'].includes(m)) return;

  const cleanUrl = (url || '').split('?')[0].toLowerCase();
  if (cleanUrl.includes('/auth/')) return;

  const label = resolveResourceLabel(cleanUrl);

  if (cleanUrl.endsWith('/submit')) {
    toast.success(`${label} təsdiqləndi`, 'Əməliyyat uğurla icra olundu.');
    return;
  }
  if (cleanUrl.endsWith('/cancel')) {
    toast.success(`${label} ləğv edildi`, 'Əməliyyat uğurla icra olundu.');
    return;
  }

  if (m === 'post') {
    toast.success(`${label} yaradıldı`, 'Yeni qeyd əlavə olundu.');
  } else if (m === 'put' || m === 'patch') {
    toast.success(`${label} yeniləndi`, 'Dəyişikliklər yadda saxlanıldı.');
  } else if (m === 'delete') {
    toast.success(`${label} silindi`, 'Qeyd sistemdən silindi.');
  }
}

export function notifyApiError(error: any): void {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.title ||
    error?.message ||
    'Gözlənilməz xəta baş verdi.';
  toast.error('Xəta baş verdi', String(message));
}
