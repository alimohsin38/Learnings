'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

export type AppModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  disableClose?: boolean;
};

export function AppModal({ open, onClose, title, children, footer, size = 'md', disableClose = false }: AppModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !disableClose) {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    if (!wasOpenRef.current) {
      closeRef.current?.focus();
      wasOpenRef.current = true;
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [disableClose, onClose, open]);

  if (!open) return null;

  const sizeClass = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={!disableClose ? onClose : undefined}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'app-modal-title' : undefined}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl ${sizeClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        {(title || !disableClose) && (
          <div className="mb-4 flex items-center justify-between gap-3">
            {title ? <h3 id="app-modal-title" className="text-xl font-semibold text-slate-900">{title}</h3> : <div />}
            {!disableClose ? (
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            ) : null}
          </div>
        )}
        <div>{children}</div>
        {footer ? <div className="mt-5 flex justify-end gap-3">{footer}</div> : null}
      </div>
    </div>
  );
}

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  danger = false,
}: ConfirmDialogProps) {
  return (
    <AppModal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm leading-6 text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`rounded-full px-4 py-2 text-sm font-medium text-white ${danger ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-900 hover:bg-slate-700'}`}
        >
          {confirmLabel}
        </button>
      </div>
    </AppModal>
  );
}
