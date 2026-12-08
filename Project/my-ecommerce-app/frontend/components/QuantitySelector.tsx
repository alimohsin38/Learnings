'use client';

import { Minus, Plus, ShoppingBag } from 'lucide-react';

export type QuantitySelectorProps = {
  quantity: number;
  min?: number;
  max?: number;
  onChange: (nextQuantity: number) => void;
  onAdd?: () => void;
  buttonLabel?: string;
  compact?: boolean;
  className?: string;
  buttonClassName?: string;
};

export function QuantitySelector({
  quantity,
  min = 0,
  max,
  onChange,
  onAdd,
  buttonLabel = 'Add to cart',
  compact = false,
  className = '',
  buttonClassName = '',
}: QuantitySelectorProps) {
  const handleIncrement = () => onChange(Math.min(max ?? Number.MAX_SAFE_INTEGER, quantity + 1));
  const handleDecrement = () => {
    const next = quantity - 1;
    if (next <= min) {
      onChange(min);
      return;
    }
    onChange(next);
  };

  const renderAddButton = () => (
    <button
      type="button"
      onClick={() => onAdd?.()}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 whitespace-nowrap ${compact ? 'w-full' : ''} ${buttonClassName}`}
    >
      <ShoppingBag className="h-4 w-4" />
      {buttonLabel}
    </button>
  );

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? 'w-full justify-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-2 py-1' : ''} ${className}`}>
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
        <button type="button" onClick={handleDecrement} className="rounded-full p-1 hover:bg-slate-200" aria-label="Decrease quantity">
          <Minus className="h-4 w-4" />
        </button>
        <span className="min-w-6 text-center text-sm font-medium text-slate-700">{quantity}</span>
        <button type="button" onClick={handleIncrement} className="rounded-full p-1 hover:bg-slate-200" aria-label="Increase quantity">
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {renderAddButton()}
    </div>
  );
}
