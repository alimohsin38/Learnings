import axios from 'axios';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window === 'undefined') {
    return config;
  }

  const token = window.localStorage.getItem('shopphere-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export async function getProducts() {
  const response = await api.get('products');
  return response.data.data ?? [];
}

export async function getAdminProducts() {
  const response = await api.get('admin/products');
  return response.data.data ?? [];
}

export async function getProductById(productId: string) {
  const response = await api.get(`products/${productId}`);
  return response.data.data;
}

export async function requestProductAvailabilityNotification(productId: string, email: string) {
  const response = await api.post(`products/${productId}/notify-me`, { email });
  return response.data.data;
}

export async function createProduct(payload: {
  name: string;
  description: string;
  priceInPaise: number;
  imageUrl: string;
  stock: number;
  category: string;
  isActive?: boolean;
}) {
  const response = await api.post('admin/products', payload);
  return response.data.data;
}

export async function updateProduct(productId: string, payload: {
  name?: string;
  description?: string;
  priceInPaise?: number;
  imageUrl?: string;
  stock?: number;
  category?: string;
  isActive?: boolean;
}) {
  const response = await api.patch(`admin/products/${productId}`, payload);
  return response.data.data;
}

export async function deleteProduct(productId: string) {
  const response = await api.delete(`admin/products/${productId}`);
  return response.data;
}

export async function createOrder(payload: unknown) {
  const response = await api.post('orders', payload);
  return response.data.data;
}

export async function getOrders() {
  const response = await api.get('orders');
  return response.data.data ?? [];
}

export async function getMyOrders() {
  const response = await api.get('orders/me');
  return response.data.data ?? [];
}

export async function updateMyOrder(orderId: string, payload: { customer?: { name?: string; email?: string; phone?: string; address?: string } }) {
  const response = await api.patch(`orders/${orderId}`, payload);
  return response.data.data;
}

export async function deleteMyOrder(orderId: string) {
  const response = await api.delete(`orders/${orderId}`);
  return response.data;
}

export async function getAdminUsers() {
  const response = await api.get('admin/users');
  return response.data.data ?? [];
}

export async function createAdminUser(payload: { name: string; email: string; password: string; role?: 'customer' | 'admin' }) {
  const response = await api.post('admin/users', payload);
  return response.data.data;
}

export async function updateAdminUser(userId: string, payload: { name?: string; email?: string; password?: string; role?: 'customer' | 'admin' }) {
  const response = await api.patch(`admin/users/${userId}`, payload);
  return response.data.data;
}

export async function deleteAdminUser(userId: string) {
  const response = await api.delete(`admin/users/${userId}`);
  return response.data;
}

export async function getAdminOrders() {
  const response = await api.get('admin/orders');
  return response.data.data ?? [];
}

export async function updateAdminOrder(orderId: string, payload: { customer?: { name?: string; email?: string; phone?: string; address?: string }; orderStatus?: string; paymentStatus?: string }) {
  const response = await api.patch(`admin/orders/${orderId}`, payload);
  return response.data.data;
}

export async function deleteAdminOrder(orderId: string) {
  const response = await api.delete(`admin/orders/${orderId}`);
  return response.data;
}

export async function updateOrderStatus(orderId: string, payload: { orderStatus: string }) {
  const response = await api.patch(`orders/${orderId}/status`, payload);
  return response.data.data;
}

export async function requestOrderReturn(orderId: string, reason: string) {
  const response = await api.post(`orders/${orderId}/return`, { reason });
  return response.data.data;
}

export async function resolveReturnRequest(orderId: string, decision: 'approved' | 'rejected' | 'completed') {
  const response = await api.patch(`orders/${orderId}/return-status`, { decision });
  return response.data.data;
}

export async function createPaymentOrder(orderId: string) {
  const response = await api.post('payments/create-order', { orderId });
  return response.data.data;
}

export async function verifyPayment(paymentData: unknown) {
  const response = await api.post('payments/verify', paymentData);
  return response.data.data;
}

export async function getOrderById(orderId: string) {
  const response = await api.get(`orders/${orderId}`);
  return response.data.data;
}
