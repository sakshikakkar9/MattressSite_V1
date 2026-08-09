"use client";

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Loader2, RefreshCw, Eye, Calendar, User, Phone, MapPin, CheckCircle2 } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected Order Detail modal state
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [statusInput, setStatusInput] = useState('');
  const [statusSubmitting, setStatusSubmitting] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      } else {
        setError('Failed to load orders.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleViewDetails = (ord: any) => {
    setSelectedOrder(ord);
    setStatusInput(ord.status);
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setError('');
    setSuccess('');
    setStatusSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedOrder.id,
          status: statusInput,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess('Order status updated successfully!');
        setSelectedOrder({ ...selectedOrder, status: statusInput });
        await loadOrders();
      } else {
        setError(data.error || 'Failed to update order status.');
      }
    } catch (err) {
      console.error(err);
      setError('Network request error.');
    } finally {
      setStatusSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'PAID': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'SHIPPED': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'DELIVERED': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'CANCELLED': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-8">

      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-indigo-500" /> Sleep Order Processing
          </h1>
          <p className="text-xs text-slate-500 mt-1">Review customer bookings, track logistics pipelines, and update order statuses.</p>
        </div>
        <button
          onClick={loadOrders}
          className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 bg-white"
          title="Refresh orders book"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Left Column: Orders listing */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
            Platform Orders Ledger ({orders.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">No orders booked on the platform yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer Details</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4 text-center">Tracking Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500 font-bold max-w-[100px] truncate">{ord.id}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800">{ord.user?.name || 'Guest User'}</p>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{ord.user?.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-black text-indigo-600">₹{Number(ord.totalAmount).toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${getStatusColor(ord.status)}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right flex justify-end">
                        <button
                          onClick={() => handleViewDetails(ord)}
                          className="p-1.5 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg bg-white text-slate-400 transition-all flex items-center gap-1 font-bold text-[10px]"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Order Detail Viewer & Status Modifier */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-indigo-500" />
            Order Details Inspector
          </h2>

          {!selectedOrder ? (
            <p className="text-xs text-slate-400 py-12 text-center">Select an order on the left to inspect its parameters, receipt, and address details.</p>
          ) : (
            <div className="space-y-6 text-xs">

              {/* Order Info */}
              <div className="space-y-2 bg-slate-50 border border-slate-100 rounded-xl p-4">
                <p className="font-mono text-[9px] text-slate-400 font-bold">ID: {selectedOrder.id}</p>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-extrabold text-slate-800 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                  <span className={`px-2 py-0.5 border rounded text-[9px] font-bold uppercase ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              {/* Customer parameters */}
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Customer Destination</p>
                <div className="space-y-2 bg-white border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-500" /> {selectedOrder.user?.name || 'Guest User'}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400 pl-5">{selectedOrder.user?.email}</p>
                  <div className="border-t border-slate-100 pt-2 mt-2 flex gap-1.5 items-start">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] font-medium text-slate-500">{selectedOrder.shippingAddress}</p>
                  </div>
                </div>
              </div>

              {/* Items Breakdown list */}
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Item Receipt Breakdown</p>
                <div className="space-y-2 bg-slate-50 border border-slate-100 rounded-xl p-3 max-h-48 overflow-y-auto">
                  {selectedOrder.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center text-[10px] py-1">
                      <div>
                        <p className="font-bold text-slate-700">{item.product?.name || 'Sleep Product'}</p>
                        <p className="text-slate-400 font-semibold mt-0.5">Size: {item.size} × {item.quantity}</p>
                      </div>
                      <span className="font-extrabold text-slate-800">
                        ₹{(Number(item.priceAtPurchase) * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                  <div className="border-t border-slate-200/50 pt-2 mt-2 flex justify-between font-black text-slate-900 text-xs">
                    <span>Total Paid</span>
                    <span className="text-indigo-600">₹{Number(selectedOrder.totalAmount).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Status Modifier form */}
              <form onSubmit={handleStatusUpdate} className="space-y-3 pt-2 border-t border-slate-100">
                <label className="text-[10px] uppercase font-black text-slate-500">Logistics Status Modifier</label>
                <div className="flex gap-2">
                  <select
                    required
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="flex-grow px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <button
                    type="submit"
                    disabled={statusSubmitting}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-1 flex-shrink-0 shadow-md"
                  >
                    {statusSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Update Status'}
                  </button>
                </div>
              </form>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl font-bold">
                  ⚠ {error}
                </div>
              )}

              {success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-xl font-bold flex gap-2 items-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{success}</span>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
