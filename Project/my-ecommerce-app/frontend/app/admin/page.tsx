'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  createAdminUser,
  createProduct,
  deleteAdminOrder,
  deleteProduct,
  deleteAdminUser,
  getAdminOrders,
  getAdminProducts,
  getAdminUsers,
  resolveReturnRequest,
  updateAdminOrder,
  updateAdminUser,
  updateOrderStatus,
  updateProduct,
} from '@/lib/api';
import { getStoredUser, isSuperAdminUser, type AppUser } from '@/lib/auth';
import { AppModal, ConfirmDialog } from '@/components/AppModal';
import type { Order } from '@/types/order';

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'failed', 'returned'];
type AdminTab = 'users' | 'orders' | 'products';

const emptyUserForm = { name: '', email: '', password: '', role: 'customer' as 'customer' | 'admin' };
const emptyProductForm = {
  name: '',
  description: '',
  priceInPaise: '',
  imageUrl: '',
  stock: '',
  category: '',
};

const formatCurrency = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

const formatDateTime = (value?: string) => {
  if (!value) return 'Not available';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed);
};

export default function AdminPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [userSearch, setUserSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderForm, setOrderForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUserForm, setEditingUserForm] = useState({ name: '', email: '', role: 'customer' as 'customer' | 'admin', password: '' });
  const [userErrors, setUserErrors] = useState<Record<string, string>>({});
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});
  const [confirmState, setConfirmState] = useState<{ type: 'user-delete' | 'product-delete' | 'order-delete'; payload?: string; message?: string } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [viewOrderId, setViewOrderId] = useState<string | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingProductForm, setEditingProductForm] = useState({
    name: '',
    description: '',
    priceInPaise: '',
    imageUrl: '',
    stock: '',
    category: '',
    isActive: true,
  });

  useEffect(() => {
    const user = getStoredUser();
    setCurrentUser(user);
    if (!user || user.role !== 'admin') {
      router.replace('/login');
      return;
    }

    async function loadDashboard() {
      try {
        const [userList, orderList, productList] = await Promise.all([getAdminUsers(), getAdminOrders(), getAdminProducts()]);
        setUsers(userList);
        setOrders(orderList);
        setProducts(productList);
      } catch {
        setUsers([]);
        setOrders([]);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    void loadDashboard();
  }, [router]);

  const refreshDashboard = async () => {
    const [userList, orderList, productList] = await Promise.all([getAdminUsers(), getAdminOrders(), getAdminProducts()]);
    setUsers(userList);
    setOrders(orderList);
    setProducts(productList);
  };

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query));
  }, [userSearch, users]);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter((order) =>
      `${order.orderNumber} ${order.customer.name} ${order.customer.email} ${order.customer.phone} ${order.orderStatus}`
        .toLowerCase()
        .includes(query),
    );
  }, [orderSearch, orders]);

  const summaryCards = useMemo(() => ({
    users: users.length,
    orders: orders.length,
    paid: orders.filter((order) => order.paymentStatus === 'paid').length,
    returnRequests: orders.filter((order) => order.returnStatus === 'requested').length,
  }), [orders, users]);

  const handleStatusChange = async (orderId: string, value: string) => {
    await updateOrderStatus(orderId, { orderStatus: value });
    await refreshDashboard();
  };

  const handlePaymentStatusChange = async (orderId: string, value: string) => {
    await updateAdminOrder(orderId, { paymentStatus: value });
    await refreshDashboard();
  };

  const handleReturnDecision = async (orderId: string, decision: 'approved' | 'rejected' | 'completed') => {
    await resolveReturnRequest(orderId, decision);
    await refreshDashboard();
  };

  const isSuperAdmin = isSuperAdminUser(currentUser);

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!userForm.name.trim()) nextErrors.name = 'Name is required.';
    if (!userForm.email.trim()) nextErrors.email = 'Email is required.';
    if (userForm.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setUserErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      await createAdminUser(userForm);
      setUserForm(emptyUserForm);
      setUserErrors({});
      await refreshDashboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create user.';
      setBanner(message);
    }
  };

  const handleOpenUserEdit = (userId: string) => {
    const targetUser = users.find((user) => user._id === userId);
    if (!targetUser) return;

    setUserErrors({});
    setEditingUserId(userId);
    setEditingUserForm({
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      password: '',
    });
  };

  const handleSaveUserEdit = async () => {
    if (!editingUserId) return;
    if (currentUser && editingUserId === currentUser._id) {
      setBanner('You cannot change your own role.');
      return;
    }
    if (!isSuperAdmin) {
      setBanner('Only the default admin can change user roles.');
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (!editingUserForm.name.trim()) nextErrors.name = 'Name is required.';
    if (!editingUserForm.email.trim()) nextErrors.email = 'Email is required.';
    if (editingUserForm.password.trim() && editingUserForm.password.trim().length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setUserErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      await updateAdminUser(editingUserId, {
        name: editingUserForm.name.trim(),
        email: editingUserForm.email.trim(),
        role: editingUserForm.role,
        ...(editingUserForm.password.trim() ? { password: editingUserForm.password.trim() } : {}),
      });

      setEditingUserId(null);
      setEditingUserForm({ name: '', email: '', role: 'customer', password: '' });
      setUserErrors({});
      await refreshDashboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update user.';
      setBanner(message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!isSuperAdmin) {
      setBanner('Only the default admin can delete users.');
      return;
    }
    setConfirmState({ type: 'user-delete', payload: userId, message: 'Delete this user? This action cannot be undone.' });
  };

  const handleCreateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!productForm.name.trim()) nextErrors.name = 'Product name is required.';
    if (!productForm.category.trim()) nextErrors.category = 'Category is required.';
    if (!productForm.imageUrl.trim()) nextErrors.imageUrl = 'Image URL is required.';
    if (!productForm.description.trim()) nextErrors.description = 'Description is required.';
    if (!productForm.priceInPaise || Number(productForm.priceInPaise) <= 0) nextErrors.priceInPaise = 'Price must be greater than zero.';
    if (productForm.stock === '' || Number(productForm.stock) < 0) nextErrors.stock = 'Stock must be a valid non-negative number.';
    setProductErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const description = productForm.description.trim();
    const stock = Number(productForm.stock);

    try {
      await createProduct({
        name: productForm.name.trim(),
        description,
        priceInPaise: Math.round(Number(productForm.priceInPaise) * 100),
        imageUrl: productForm.imageUrl.trim(),
        stock,
        category: productForm.category.trim(),
        isActive: stock > 0,
      });

      setProductForm(emptyProductForm);
      setProductErrors({});
      await refreshDashboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create product.';
      setBanner(message);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setConfirmState({ type: 'product-delete', payload: productId, message: 'Delete this product from the storefront?' });
  };

  const handleOpenProductEdit = (product: any) => {
    setProductErrors({});
    setEditingProductId(product._id);
    setEditingProductForm({
      name: product.name,
      description: product.description,
      priceInPaise: String(product.priceInPaise / 100),
      imageUrl: product.imageUrl,
      stock: String(product.stock),
      category: product.category,
      isActive: product.isActive,
    });
  };

  const handleSaveProductEdit = async () => {
    if (!editingProductId) return;

    const nextErrors: Record<string, string> = {};
    if (!editingProductForm.name.trim()) nextErrors.name = 'Product name is required.';
    if (!editingProductForm.category.trim()) nextErrors.category = 'Category is required.';
    if (!editingProductForm.imageUrl.trim()) nextErrors.imageUrl = 'Image URL is required.';
    if (!editingProductForm.description.trim() || editingProductForm.description.trim().length < 3) nextErrors.description = 'Description must be at least 3 characters.';
    if (!editingProductForm.priceInPaise || Number(editingProductForm.priceInPaise) <= 0) nextErrors.priceInPaise = 'Price must be greater than zero.';
    if (editingProductForm.stock === '' || Number(editingProductForm.stock) < 0) nextErrors.stock = 'Stock must be a valid non-negative number.';
    setProductErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const description = editingProductForm.description.trim();
    const nextStock = Number(editingProductForm.stock);
    const nextIsActive = editingProductForm.isActive && nextStock > 0;

    try {
      await updateProduct(editingProductId, {
        name: editingProductForm.name.trim(),
        description,
        priceInPaise: Math.round(Number(editingProductForm.priceInPaise) * 100),
        imageUrl: editingProductForm.imageUrl.trim(),
        stock: nextStock,
        category: editingProductForm.category.trim(),
        isActive: nextIsActive,
      });

      setEditingProductId(null);
      setEditingProductForm({ name: '', description: '', priceInPaise: '', imageUrl: '', stock: '', category: '', isActive: true });
      setProductErrors({});
      await refreshDashboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update product.';
      setBanner(message);
    }
  };

  const handleToggleProductAvailability = async (product: any) => {
    const nextIsActive = !product.isActive;
    await updateProduct(product._id, {
      stock: nextIsActive ? Math.max(product.stock || 1, 1) : 0,
      isActive: nextIsActive,
    });
    await refreshDashboard();
  };

  const handleOpenOrderEdit = (order: Order) => {
    setEditingOrderId(order._id);
    setOrderForm({
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      address: order.customer.address,
    });
  };

  const handleViewOrderDetails = (orderId: string) => {
    setViewOrderId(orderId);
  };

  const selectedOrder = viewOrderId ? orders.find((order) => order._id === viewOrderId) ?? null : null;

  const handleSaveOrderEdit = async (orderId: string) => {
    await updateAdminOrder(orderId, {
      customer: {
        name: orderForm.name,
        email: orderForm.email,
        phone: orderForm.phone,
        address: orderForm.address,
      },
    });
    setEditingOrderId(null);
    await refreshDashboard();
  };

  const handleDeleteOrder = async (orderId: string) => {
    setConfirmState({ type: 'order-delete', payload: orderId, message: 'Delete this order?' });
  };

  const executeConfirmAction = async () => {
    if (!confirmState?.payload) return;

    try {
      if (confirmState.type === 'user-delete') {
        await deleteAdminUser(confirmState.payload);
      }
      if (confirmState.type === 'product-delete') {
        await deleteProduct(confirmState.payload);
      }
      if (confirmState.type === 'order-delete') {
        await deleteAdminOrder(confirmState.payload);
      }
      setConfirmState(null);
      await refreshDashboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to complete the requested action.';
      setBanner(message);
      setConfirmState(null);
    }
  };

  if (loading) {
    return <main className="mx-auto max-w-7xl px-4 py-10 text-slate-700">Loading admin dashboard...</main>;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">Admin</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Store administration</h1>
        </div>
        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${activeTab === 'users' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${activeTab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${activeTab === 'products' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Products
          </button>
        </div>
      </div>

      {banner ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {banner}
        </div>
      ) : null}

      {activeTab !== 'products' ? (
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Users</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{summaryCards.users}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Orders</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{summaryCards.orders}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Paid</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{summaryCards.paid}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Return requests</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{summaryCards.returnRequests}</p>
          </div>
        </div>
      ) : null}

      {activeTab === 'products' ? (
        <>
          <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Add product</h2>
            <form onSubmit={handleCreateProduct} className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Product name *</label>
                <input value={productForm.name} onChange={(event) => {
                  setProductForm((current) => ({ ...current, name: event.target.value }));
                  setProductErrors((current) => ({ ...current, name: !event.target.value.trim() ? 'Product name is required.' : '' }));
                }} placeholder="Product name" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.name ? <p className="mt-1 text-xs text-red-600">{productErrors.name}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Category *</label>
                <input value={productForm.category} onChange={(event) => {
                  setProductForm((current) => ({ ...current, category: event.target.value }));
                  setProductErrors((current) => ({ ...current, category: !event.target.value.trim() ? 'Category is required.' : '' }));
                }} placeholder="Category" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.category ? <p className="mt-1 text-xs text-red-600">{productErrors.category}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Price in INR *</label>
                <input type="number" value={productForm.priceInPaise} onChange={(event) => {
                  setProductForm((current) => ({ ...current, priceInPaise: event.target.value }));
                  setProductErrors((current) => ({ ...current, priceInPaise: !event.target.value || Number(event.target.value) <= 0 ? 'Price must be greater than zero.' : '' }));
                }} placeholder="Price in INR" min="0" step="0.01" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.priceInPaise ? <p className="mt-1 text-xs text-red-600">{productErrors.priceInPaise}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Stock quantity *</label>
                <input type="number" value={productForm.stock} onChange={(event) => {
                  setProductForm((current) => ({ ...current, stock: event.target.value }));
                  setProductErrors((current) => ({ ...current, stock: event.target.value === '' || Number(event.target.value) < 0 ? 'Stock must be a valid non-negative number.' : '' }));
                }} placeholder="Stock quantity" min="0" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.stock ? <p className="mt-1 text-xs text-red-600">{productErrors.stock}</p> : null}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Image URL *</label>
                <input value={productForm.imageUrl} onChange={(event) => {
                  setProductForm((current) => ({ ...current, imageUrl: event.target.value }));
                  setProductErrors((current) => ({ ...current, imageUrl: !event.target.value.trim() ? 'Image URL is required.' : '' }));
                }} placeholder="Image URL" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.imageUrl ? <p className="mt-1 text-xs text-red-600">{productErrors.imageUrl}</p> : null}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Description *</label>
                <textarea value={productForm.description} onChange={(event) => {
                  setProductForm((current) => ({ ...current, description: event.target.value }));
                  setProductErrors((current) => ({ ...current, description: !event.target.value.trim() ? 'Description is required.' : '' }));
                }} placeholder="Description" className="mt-1 min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {productErrors.description ? <p className="mt-1 text-xs text-red-600">{productErrors.description}</p> : null}
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700">Add product</button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-xl font-semibold text-slate-900">Product catalog</h2>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
              {products.length === 0 ? (
                <p className="text-sm text-slate-500">No products yet.</p>
              ) : (
                products.map((product) => (
                  <div key={product._id} className="rounded-2xl border border-slate-200 p-4 shadow-sm">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-32 w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-32 items-center justify-center bg-slate-100 text-xs font-medium uppercase tracking-[0.2em] text-slate-400">No image</div>
                      )}
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{product.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{product.category}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleOpenProductEdit(product)} className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">Edit</button>
                        <button type="button" onClick={() => handleDeleteProduct(product._id)} className="rounded-full border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{product.description}</p>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900">{formatCurrency(product.priceInPaise)}</span>
                      <span className="text-slate-500">Stock: {product.stock}</span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Created on {formatDateTime(product.createdAt)}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${product.isActive && product.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {product.isActive && product.stock > 0 ? 'Active' : product.stock <= 0 ? 'Out of stock' : 'Disabled'}
                      </span>
                      <button type="button" onClick={() => void handleToggleProductAvailability(product)} className="rounded-full border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        {product.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      ) : null}

      {activeTab === 'users' ? (
        <>
          <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Create user</h2>
            </div>
            <form onSubmit={handleCreateUser} className="mt-4 grid gap-4 md:grid-cols-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Name *</label>
                <input value={userForm.name} onChange={(event) => setUserForm((current) => ({ ...current, name: event.target.value }))} placeholder="Name" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {userErrors.name ? <p className="mt-1 text-xs text-red-600">{userErrors.name}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Email *</label>
                <input type="email" value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} placeholder="Email" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {userErrors.email ? <p className="mt-1 text-xs text-red-600">{userErrors.email}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Password *</label>
                <input type="password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} placeholder="Password" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
                {userErrors.password ? <p className="mt-1 text-xs text-red-600">{userErrors.password}</p> : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Role</label>
                {isSuperAdmin ? (
                  <select value={userForm.role} onChange={(event) => setUserForm((current) => ({ ...current, role: event.target.value as 'customer' | 'admin' }))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none">
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                ) : (
                  <div className="mt-1 flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">Customer</div>
                )}
              </div>
              <div className="md:col-span-4 flex justify-end">
                <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700">Add</button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Users</h2>
              <input
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
                placeholder="Search users"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-500 focus:outline-none md:max-w-xs"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    {isSuperAdmin ? <th className="px-4 py-3 font-semibold">Role</th> : null}
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length ? filteredUsers.map((user) => (
                    <tr key={user._id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                      <td className="px-4 py-3 text-slate-700">{user.email}</td>
                      {isSuperAdmin ? (
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{user.role}</span>
                        </td>
                      ) : null}
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleOpenUserEdit(String(user._id))} className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700">Edit</button>
                          {isSuperAdmin ? <button type="button" onClick={() => void handleDeleteUser(String(user._id))} className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">Delete</button> : null}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={isSuperAdmin ? 4 : 3} className="px-4 py-8 text-center text-slate-500">No users match your search.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {activeTab === 'orders' ? (
        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Orders</h2>
            <input
              value={orderSearch}
              onChange={(event) => setOrderSearch(event.target.value)}
              placeholder="Search order, customer or status"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-500 focus:outline-none md:max-w-sm"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-3 py-3 font-semibold">Order</th>
                  <th className="px-3 py-3 font-semibold">Customer</th>
                  <th className="px-3 py-3 font-semibold">Created</th>
                  <th className="px-3 py-3 font-semibold">Payment</th>
                  <th className="px-3 py-3 font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Return</th>
                  <th className="px-3 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length ? filteredOrders.map((order) => (
                  <tr key={order._id} className="border-t border-slate-200 align-top">
                    <td className="px-3 py-3 align-top">
                      <div className="min-w-[110px]">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-600">{order.orderNumber}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{order.paymentStatus}</p>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="min-w-[180px]">
                        <p className="font-medium text-slate-800">{order.customer.name}</p>
                        <p className="break-words text-[12px] text-slate-500">{order.customer.email}</p>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top text-[12px] text-slate-600">
                      <div className="min-w-[140px] leading-relaxed">{formatDateTime(order.createdAt)}</div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="min-w-[170px]">
                        <select
                          value={order.paymentStatus}
                          onChange={(event) => void handlePaymentStatusChange(order._id, event.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-slate-500 focus:outline-none"
                        >
                          <option value="pending">pending</option>
                          <option value="paid">paid</option>
                          <option value="failed">failed</option>
                          <option value="refunded">refunded</option>
                        </select>
                        <p className="mt-1 text-[10px] leading-snug text-slate-500">Updated: {formatDateTime(order.paymentStatusUpdatedAt ?? order.updatedAt)}</p>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top font-semibold text-slate-900">{formatCurrency(order.totalInPaise)}</td>
                    <td className="px-3 py-3 align-top">
                      <div className="min-w-[130px]">
                        <select
                          value={order.orderStatus}
                          onChange={(event) => void handleStatusChange(order._id, event.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-slate-500 focus:outline-none"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="min-w-[120px]">
                        {order.returnStatus === 'requested' ? (
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => void handleReturnDecision(order._id, 'approved')} className="rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-medium text-white">Approve</button>
                            <button type="button" onClick={() => void handleReturnDecision(order._id, 'rejected')} className="rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-medium text-white">Reject</button>
                          </div>
                        ) : (
                          <span className="inline-block rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">{order.returnStatus ?? 'not_requested'}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="flex min-w-[130px] flex-col gap-2">
                        <button type="button" onClick={() => handleViewOrderDetails(order._id)} className="rounded-full border border-slate-300 bg-white px-2.5 py-1.5 text-[10px] font-medium text-slate-700">View</button>
                        <button type="button" onClick={() => handleOpenOrderEdit(order)} className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-[10px] font-medium text-sky-700">Edit</button>
                        <button type="button" onClick={() => void handleDeleteOrder(order._id)} className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[10px] font-medium text-red-700">Delete</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">No orders match your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <AppModal open={Boolean(editingProductId)} onClose={() => { setEditingProductId(null); setProductErrors({}); }} title="Edit product" size="lg">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-600 md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">Name *</span>
            <input
              value={editingProductForm.name}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, name: event.target.value }));
                setProductErrors((current) => ({ ...current, name: !event.target.value.trim() ? 'Product name is required.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.name ? <p className="mt-1 text-xs text-red-600">{productErrors.name}</p> : null}
          </label>
          <label className="text-sm text-slate-600 md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">Category *</span>
            <input
              value={editingProductForm.category}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, category: event.target.value }));
                setProductErrors((current) => ({ ...current, category: !event.target.value.trim() ? 'Category is required.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.category ? <p className="mt-1 text-xs text-red-600">{productErrors.category}</p> : null}
          </label>
          <label className="text-sm text-slate-600 md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">Price in INR *</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={editingProductForm.priceInPaise}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, priceInPaise: event.target.value }));
                setProductErrors((current) => ({ ...current, priceInPaise: !event.target.value || Number(event.target.value) <= 0 ? 'Price must be greater than zero.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.priceInPaise ? <p className="mt-1 text-xs text-red-600">{productErrors.priceInPaise}</p> : null}
          </label>
          <label className="text-sm text-slate-600 md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">Stock quantity *</span>
            <input
              type="number"
              min="0"
              value={editingProductForm.stock}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, stock: event.target.value }));
                setProductErrors((current) => ({ ...current, stock: event.target.value === '' || Number(event.target.value) < 0 ? 'Stock must be a valid non-negative number.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.stock ? <p className="mt-1 text-xs text-red-600">{productErrors.stock}</p> : null}
          </label>
          <label className="text-sm text-slate-600 md:col-span-2 flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5">
            <span className="font-medium text-slate-700">Enable this product</span>
            <input
              type="checkbox"
              checked={editingProductForm.isActive}
              onChange={(event) => setEditingProductForm((current) => ({ ...current, isActive: event.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
          </label>
          <label className="text-sm text-slate-600 md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Image URL *</span>
            <input
              value={editingProductForm.imageUrl}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, imageUrl: event.target.value }));
                setProductErrors((current) => ({ ...current, imageUrl: !event.target.value.trim() ? 'Image URL is required.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.imageUrl ? <p className="mt-1 text-xs text-red-600">{productErrors.imageUrl}</p> : null}
          </label>
          {editingProductForm.imageUrl ? (
            <div className="text-sm text-slate-600 md:col-span-2">
              <span className="mb-2 block font-medium text-slate-700">Image preview</span>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img src={editingProductForm.imageUrl} alt="Product preview" className="h-48 w-full object-cover" />
              </div>
            </div>
          ) : null}
          <label className="text-sm text-slate-600 md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Description *</span>
            <textarea
              value={editingProductForm.description}
              onChange={(event) => {
                setEditingProductForm((current) => ({ ...current, description: event.target.value }));
                setProductErrors((current) => ({ ...current, description: !event.target.value.trim() || event.target.value.trim().length < 3 ? 'Description must be at least 3 characters.' : '' }));
              }}
              className="min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {productErrors.description ? <p className="mt-1 text-xs text-red-600">{productErrors.description}</p> : null}
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => { setEditingProductId(null); setProductErrors({}); }} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
          <button type="button" onClick={() => void handleSaveProductEdit()} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">Save changes</button>
        </div>
      </AppModal>

      <AppModal open={Boolean(editingUserId)} onClose={() => { setEditingUserId(null); setUserErrors({}); }} title="Edit user" size="md">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-600 md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">Name *</span>
            <input
              value={editingUserForm.name}
              onChange={(event) => {
                setEditingUserForm((current) => ({ ...current, name: event.target.value }));
                setUserErrors((current) => ({ ...current, name: !event.target.value.trim() ? 'Name is required.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {userErrors.name ? <p className="mt-1 text-xs text-red-600">{userErrors.name}</p> : null}
          </label>
          {isSuperAdmin ? (
            <label className="text-sm text-slate-600 md:col-span-1">
              <span className="mb-1 block font-medium text-slate-700">Role</span>
              <select
                value={editingUserForm.role}
                onChange={(event) => setEditingUserForm((current) => ({ ...current, role: event.target.value as 'customer' | 'admin' }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          ) : (
            <div className="flex items-end md:col-span-1">
              <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                Role: {editingUserForm.role}
              </div>
            </div>
          )}
          <label className="text-sm text-slate-600 md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Email *</span>
            <input
              type="email"
              value={editingUserForm.email}
              onChange={(event) => {
                setEditingUserForm((current) => ({ ...current, email: event.target.value }));
                setUserErrors((current) => ({ ...current, email: !event.target.value.trim() ? 'Email is required.' : '' }));
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {userErrors.email ? <p className="mt-1 text-xs text-red-600">{userErrors.email}</p> : null}
          </label>
          <label className="text-sm text-slate-600 md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">New password (leave blank to keep unchanged)</span>
            <input
              type="password"
              value={editingUserForm.password}
              onChange={(event) => {
                setEditingUserForm((current) => ({ ...current, password: event.target.value }));
                setUserErrors((current) => ({ ...current, password: event.target.value && event.target.value.trim().length < 6 ? 'Password must be at least 6 characters.' : '' }));
              }}
              placeholder="Optional"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {userErrors.password ? <p className="mt-1 text-xs text-red-600">{userErrors.password}</p> : null}
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => { setEditingUserId(null); setUserErrors({}); }} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
          <button type="button" onClick={() => void handleSaveUserEdit()} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">Save changes</button>
        </div>
      </AppModal>

      <AppModal open={Boolean(editingOrderId)} onClose={() => setEditingOrderId(null)} title="Edit order details" size="md">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-600">
            <span className="mb-1 block font-medium text-slate-700">Customer name *</span>
            <input value={orderForm.name} onChange={(event) => setOrderForm((current) => ({ ...current, name: event.target.value }))} placeholder="Customer name" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block font-medium text-slate-700">Email *</span>
            <input value={orderForm.email} onChange={(event) => setOrderForm((current) => ({ ...current, email: event.target.value }))} placeholder="Email" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block font-medium text-slate-700">Phone *</span>
            <input value={orderForm.phone} onChange={(event) => setOrderForm((current) => ({ ...current, phone: event.target.value }))} placeholder="Phone" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
          </label>
          <label className="text-sm text-slate-600 md:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Address *</span>
            <input value={orderForm.address} onChange={(event) => setOrderForm((current) => ({ ...current, address: event.target.value }))} placeholder="Address" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-500 focus:outline-none" />
          </label>
        </div>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => void handleSaveOrderEdit(editingOrderId ?? '')} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">Save changes</button>
          <button type="button" onClick={() => setEditingOrderId(null)} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
        </div>
      </AppModal>

      <AppModal open={Boolean(selectedOrder)} onClose={() => setViewOrderId(null)} title={selectedOrder ? selectedOrder.orderNumber : 'Order details'} size="lg">
        {selectedOrder ? (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Customer</h4>
                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p>{selectedOrder.customer.name}</p>
                  <p>{selectedOrder.customer.email}</p>
                  <p>{selectedOrder.customer.phone}</p>
                  <p>{selectedOrder.customer.address}</p>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Payment</h4>
                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p>Payment status: {selectedOrder.paymentStatus}</p>
                  <p>Order status: {selectedOrder.orderStatus}</p>
                  <p>Total: {formatCurrency(selectedOrder.totalInPaise)}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Items</h4>
              <div className="mt-4 space-y-3">
                {selectedOrder.items.map((item) => {
                  const productMeta = products.find((product) => product._id === item.productId);
                  return (
                    <div key={`${item.productId}-${item.quantity}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <img src={productMeta?.imageUrl ?? 'https://images.unsplash.com/...'} alt={item.productName} className="h-20 w-20 rounded-xl object-cover" />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{item.productName}</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">ID: {item.productId}</p>
                        <p className="mt-1 text-sm text-slate-600">Qty: {item.quantity} • Unit: {formatCurrency(item.unitPriceInPaise)}</p>
                      </div>
                      <p className="font-semibold text-slate-900">{formatCurrency(item.unitPriceInPaise * item.quantity)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </AppModal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.type === 'user-delete' ? 'Delete user' : confirmState?.type === 'product-delete' ? 'Delete product' : 'Delete order'}
        message={confirmState?.message ?? 'Are you sure?'}
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        danger
        onClose={() => setConfirmState(null)}
        onConfirm={() => {
          void executeConfirmAction();
        }}
      />
    </main>
  );
}
