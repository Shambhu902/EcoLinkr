// Tiny store counting in-flight API requests so the UI can show a global progress bar.
let pending = 0;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const loadingBus = {
  start() {
    pending += 1;
    emit();
  },
  end() {
    pending = Math.max(0, pending - 1);
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  getSnapshot: () => pending,
  getServerSnapshot: () => 0,
};
