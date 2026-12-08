'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { deleteMyOrder, getMyOrders, updateMyOrder } from '@/lib/api';
import { getStoredUser } from '@/lib/auth';
import { ConfirmDialog } from '@/components/AppModal';
import { validateEmail, validatePhone, validateRequiredText } from '@/lib/validation';
import type { Order } from '@/types/order';
import { useLanguage } from '@/lib/language';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

const getStatusLabel = (status: Order['orderStatus']) => {
  const labels: Record<Order['orderStatus'], string> = {
    pending: 'Pending review',
    confirmed: 'Confirmed',
    processing: 'In progress',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    failed: 'Failed',
    returned: 'Returned',
  };

  return labels[status];
};

const formatDateTime = (value?: string) => {
  if (!value) return 'Not available';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed);
};

type OrderEditFormErrors = { name?: string; email?: string; phone?: string; address?: string };

export default function AccountOrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ReturnType<typeof getStoredUser>>(null);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<OrderEditFormErrors>({});

  const loadOrders = async () => {
    try {
      const result = await getMyOrders();
      setOrders(result);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const currentUser = getStoredUser();
    setUser(currentUser);

    if (!currentUser) {
      setLoading(false);
      return;
    }

    void loadOrders();
  }, []);

  const openEdit = (order: Order) => {
    setEditingOrderId(order._id);
    setEditForm({
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      address: order.customer.address,
    });
  };

  const handleSave = async (orderId: string) => {
    const nextErrors = {
      name: validateRequiredText(editForm.name, 'Name', 2),
      email: validateEmail(editForm.email),
      phone: validatePhone(editForm.phone),
      address: validateRequiredText(editForm.address, 'Address', 8),
    };
    setFormErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);
    try {
      const updatedOrder = await updateMyOrder(orderId, {
        customer: {
          name: editForm.name,
          email: editForm.email,
          phone: editForm.phone,
          address: editForm.address,
        },
      });

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order._id === orderId ? { ...order, customer: updatedOrder.customer } : order)),
      );
      setEditingOrderId(null);
      setFormErrors({});
    } catch {
      setFormErrors({ address: 'This order cannot be edited anymore because it is no longer pending.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (orderId: string) => {
    setConfirmDeleteId(orderId);
  };

  const confirmDeleteOrder = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    try {
      await deleteMyOrder(confirmDeleteId);
      setOrders((currentOrders) => currentOrders.filter((order) => order._id !== confirmDeleteId));
      if (editingOrderId === confirmDeleteId) {
        setEditingOrderId(null);
      }
      setConfirmDeleteId(null);
    } catch {
      setConfirmDeleteId(null);
      setFormErrors({ address: 'This order is already in progress and cannot be deleted.' });
    } finally {
      setDeletingId(null);
    }
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-900">{t('loginToTrackOrders')}</h1>
        <p className="mt-3 text-slate-600">{t('signInToSee')}</p>
        <Link href="/login" className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">{t('goToLogin')}</Link>
      </main>
    );
  }

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-10 text-slate-700">{t('loadingOrders')}</main>;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('account')}</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">{t('hi')}, {user.name}</h1>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">{t('myOrders')}</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{orders.length} {t('orderCount')}</span>
        </div>

        {!orders.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
            {t('noOrdersYet')}
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isPending = order.orderStatus === 'pending';
              const isEditing = editingOrderId === order._id;

              return (
                <div key={order._id} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-600">{order.orderNumber}</p>
                      <p className="mt-2 text-lg font-semibold text-slate-900">{getStatusLabel(order.orderStatus)}</p>
                      <p className="mt-2 text-xs text-slate-500">{t('orderedOn')} {formatDateTime(order.createdAt)}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-sm text-slate-500">{t('total')}</p>
                      <p className="text-xl font-bold text-slate-900">{formatPrice(order.totalInPaise)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">{t('paymentLabel')} {order.paymentStatus}</span>
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700">{t('statusLabel')} {getStatusLabel(order.orderStatus)}</span>
                    {order.returnStatus ? (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">{t('returnLabel')} {order.returnStatus}</span>
                    ) : null}
                  </div>

                  {isEditing ? (
                    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="grid gap-3 md:grid-cols-2">
                        <label className="text-sm text-slate-600">
                          <span className="mb-1 block font-medium text-slate-700">Name *</span>
                          <input
                            value={editForm.name}
                            onChange={(event) => {
                              setEditForm((current) => ({ ...current, name: event.target.value }));
                              setFormErrors((current) => ({ ...current, name: validateRequiredText(event.target.value, 'Name', 2) }));
                            }}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
                          />
                          {formErrors.name ? <p className="mt-1 text-xs text-red-600">{formErrors.name}</p> : null}
                        </label>
                        <label className="text-sm text-slate-600">
                          <span className="mb-1 block font-medium text-slate-700">Phone *</span>
                          <input
                            value={editForm.phone}
                            onChange={(event) => {
                              setEditForm((current) => ({ ...current, phone: event.target.value }));
                              setFormErrors((current) => ({ ...current, phone: validatePhone(event.target.value) }));
                            }}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
                          />
                          {formErrors.phone ? <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p> : null}
                        </label>
                        <label className="text-sm text-slate-600 md:col-span-2">
                          <span className="mb-1 block font-medium text-slate-700">Email *</span>
                          <input
                            type="email"
                            value={editForm.email}
                            onChange={(event) => {
                              setEditForm((current) => ({ ...current, email: event.target.value }));
                              setFormErrors((current) => ({ ...current, email: validateEmail(event.target.value) }));
                            }}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
                          />
                          {formErrors.email ? <p className="mt-1 text-xs text-red-600">{formErrors.email}</p> : null}
                        </label>
                      </div>
                      <label className="block text-sm text-slate-600">
                        <span className="mb-1 block font-medium text-slate-700">Delivery address *</span>
                        <textarea
                          value={editForm.address}
                          onChange={(event) => {
                            setEditForm((current) => ({ ...current, address: event.target.value }));
                            setFormErrors((current) => ({ ...current, address: validateRequiredText(event.target.value, 'Address', 8) }));
                          }}
                          rows={3}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
                        />
                        {formErrors.address ? <p className="mt-1 text-xs text-red-600">{formErrors.address}</p> : null}
                      </label>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button type="button" onClick={() => void handleSave(order._id)} disabled={saving} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400">
                          {saving ? t('saving') : t('saveChanges')}
                        </button>
                        <button type="button" onClick={() => setEditingOrderId(null)} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">{t('cancel')}</button>
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={`/orders/${order._id}`} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">{t('viewDetails')}</Link>
                    {isPending && !isEditing ? (
                      <>
                        <button type="button" onClick={() => openEdit(order)} className="rounded-full border border-sky-300 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-100">{t('editOrder')}</button>
                        <button type="button" onClick={() => void handleDelete(order._id)} disabled={deletingId === order._id} className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60">
                          {deletingId === order._id ? t('deleting') : t('deleteOrder')}
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600">
                        {getStatusLabel(order.orderStatus)} — {t('editsLocked')}
                      </span>
                    )}
                    {order.orderStatus === 'delivered' ? (
                      <Link href={`/orders/${order._id}/return`} className="rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600">{t('returnItem')}</Link>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title={t('deletePendingOrder')}
        message={t('deleteOrderConfirm')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        danger
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          void confirmDeleteOrder();
        }}
      />
    </main>
  );
}
