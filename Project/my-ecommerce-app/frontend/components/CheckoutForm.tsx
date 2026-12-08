'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createOrder, createPaymentOrder, verifyPayment } from '@/lib/api';
import { useCart } from '@/hooks/useCart';
import { OrderSummary } from '@/components/OrderSummary';
import { ErrorMessage } from '@/components/ErrorMessage';
import { PaymentButton } from '@/components/PaymentButton';

const emptyCustomer = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

export function CheckoutForm() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const [customer, setCustomer] = useState(emptyCustomer);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [paymentData, setPaymentData] = useState<null | {
    orderId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
  }>(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceInPaise * item.quantity, 0),
    [cart],
  );

  const handleChange = (field: keyof typeof emptyCustomer, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!cart.length) {
      setError('Your cart is empty.');
      return;
    }

    try {
      setIsSubmitting(true);
      const createdOrder = await createOrder({
        customer,
        items: cart.map((item) => ({ productId: item._id, quantity: item.quantity })),
      });

      const payment = await createPaymentOrder(createdOrder._id);
      setPaymentData({
        orderId: payment.orderId,
        razorpayOrderId: payment.razorpayOrderId,
        amount: payment.amount,
        currency: payment.currency,
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create your order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSuccess = async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
    if (!paymentData) {
      return;
    }

    try {
      await verifyPayment({
        orderId: paymentData.orderId,
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
      });

      clearCart();
      router.push(`/payment/success?orderId=${paymentData.orderId}&status=success`);
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : 'Unable to confirm payment');
    }
  };

  if (!cart.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <p className="text-lg font-medium text-slate-700">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-slate-900 px-4 py-2 text-sm text-white">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Shipping details</h2>
          <p className="mt-1 text-sm text-slate-500">Enter your delivery information below.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Full name *</span>
            <input
              value={customer.name}
              onChange={(event) => handleChange('name', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              placeholder="Jane Doe"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Email *</span>
            <input
              type="email"
              value={customer.email}
              onChange={(event) => handleChange('email', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              placeholder="jane@example.com"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Phone *</span>
            <input
              value={customer.phone}
              onChange={(event) => handleChange('phone', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              placeholder="+91 98765 43210"
            />
          </label>

          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Shipping address *</span>
            <textarea
              value={customer.address}
              onChange={(event) => handleChange('address', event.target.value)}
              className="min-h-28 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              placeholder="123 Market Street, Bengaluru"
            />
          </label>
        </div>

        {error && <ErrorMessage message={error} />}

        {!paymentData ? (
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? 'Preparing order...' : 'Create order & continue to payment'}
          </button>
        ) : (
          <PaymentButton
            amount={paymentData.amount}
            currency={paymentData.currency}
            orderId={paymentData.orderId}
            razorpayOrderId={paymentData.razorpayOrderId}
            customerName={customer.name}
            onSuccess={handlePaymentSuccess}
            onFailure={() => setError('Payment was cancelled or failed. Please try again.')}
          />
        )}
      </form>

      <OrderSummary items={cart} />
    </div>
  );
}
