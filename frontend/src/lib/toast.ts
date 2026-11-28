export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
}

type Listener = (items: ToastItem[]) => void;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();
const MAX_VISIBLE = 4;

const emit = () => listeners.forEach((l) => l(items));

export const subscribe = (l: Listener) => {
  listeners.add(l);
  l(items);
  return () => {
    listeners.delete(l);
  };
};

export const dismiss = (id: number) => {
  items = items.filter((t) => t.id !== id);
  emit();
};

function push(type: ToastType, message: unknown, duration?: number): number {
  const text =
    typeof message === 'string'
      ? message
      : (message as any)?.message || 'Something went wrong. Please try again.';
  // De-duplicate identical visible toasts
  const existing = items.find((t) => t.type === type && t.message === text);
  if (existing) return existing.id;
  const id = nextId++;
  items = [...items, { id, type, message: text, duration: duration ?? (type === 'error' ? 6000 : 4000) }].slice(-MAX_VISIBLE);
  emit();
  return id;
}

export const toast = {
  success: (m: unknown, d?: number) => push('success', m, d),
  error: (m: unknown, d?: number) => push('error', m, d),
  info: (m: unknown, d?: number) => push('info', m, d),
  warning: (m: unknown, d?: number) => push('warning', m, d),
  dismiss,
};
