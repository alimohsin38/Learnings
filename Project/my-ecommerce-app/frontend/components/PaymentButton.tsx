'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function PaymentButton({
  amount,
  currency,
  orderId,
  razorpayOrderId,
  customerName,
  onSuccess,
  onFailure,
}: {
  amount: number;
  currency: string;
  orderId: string;
  razorpayOrderId: string;
  customerName: string;
  onSuccess: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => Promise<void>;
  onFailure: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const openCheckout = async () => {
    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      onFailure();
      return;
    }

    try {
      setLoading(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;

      await new Promise<void>((resolve, reject) => {
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Unable to load Razorpay Checkout script'));
        document.body.appendChild(script);
      });

      if (!window.Razorpay) {
        throw new Error('Razorpay is unavailable');
      }

      const razorpay = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'ShopSphere',
        description: `Payment for order ${customerName}`,
        order_id: razorpayOrderId,
        handler: async function handlePayment(response: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) {
          if (!response.razorpay_payment_id || !response.razorpay_order_id || !response.razorpay_signature) {
            throw new Error('Invalid Razorpay response');
          }

          await onSuccess({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        prefill: {
          name: customerName,
        },
        theme: {
          color: '#0f172a',
        },
      });

      razorpay.open();
    } catch (error) {
      console.error(error);
      onFailure();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={openCheckout}
      disabled={loading}
      className="w-full rounded-full bg-emerald-600 px-4 py-3 font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
    >
      {loading ? 'Opening Razorpay...' : `Pay ₹${(amount / 100).toLocaleString('en-IN')}`}
    </button>
  );
}
