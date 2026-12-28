import { create } from "zustand";

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel: string;
  /** omit for an info dialog with a single button */
  cancelLabel?: string;
  tone?: "danger" | "default";
}

interface ConfirmState {
  request: (ConfirmOptions & { resolve: (ok: boolean) => void }) | null;
}

export const useConfirm = create<ConfirmState>(() => ({ request: null }));

/** Promise-based replacement for window.confirm(), rendered by <ConfirmDialog />. */
export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    // a pending dialog is cancelled if a new one opens
    useConfirm.getState().request?.resolve(false);
    useConfirm.setState({ request: { ...opts, resolve } });
  });
}

export function settleConfirm(ok: boolean) {
  const req = useConfirm.getState().request;
  if (!req) return;
  useConfirm.setState({ request: null });
  req.resolve(ok);
}
