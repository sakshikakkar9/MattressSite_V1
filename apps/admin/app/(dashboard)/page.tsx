import React from 'react';
import { prisma } from '@mattress/db';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  AlertTriangle,
  Calendar,
  ArrowUpRight
} from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0; // Fresh metrics always

export default async function DashboardPage() {
  let totalRevenue = 0;
  let orderCount = 0;
  let userCount = 0;
  let lowStockCount = 0;
  let recentOrders: any[] = [];

  try {
    const orders = await prisma.order.findMany({
      where: {
        NOT: { status: 'CANCELLED' }
      }
    });

    orderCount = await prisma.order.count();
    userCount = await prisma.user.count({ where: { role: 'customer' } });
    lowStockCount = await prisma.product.count({
      where: {
        stock: { lte: 5 },
        isActive: true
      }
    });

    totalRevenue = orders.reduce((sum, ord) => sum + Number(ord.totalAmount), 0);

    recentOrders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });
  } catch (e) {
    console.error('Error fetching dashboard metrics:', e);
  }

  const averageOrderValue = orderCount > 0 ? (totalRevenue / orderCount) : 0;

  const metrics = [
    { name: 'Total Platform Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-emerald-500 bg-emerald-50 border-emerald-100' },
    { name: 'Total Sleep Orders', value: orderCount.toString(), icon: ShoppingBag, color: 'text-indigo-500 bg-indigo-50 border-indigo-100' },
    { name: 'Active Sleepers (Customers)', value: userCount.toString(), icon: Users, color: 'text-blue-500 bg-blue-50 border-blue-100' },
    { name: 'Low Inventory Alerts', value: `${lowStockCount} models`, icon: AlertTriangle, color: lowStockCount > 0 ? 'text-amber-500 bg-amber-50 border-amber-100' : 'text-slate-400 bg-slate-50 border-slate-100' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-amber-600 bg-amber-50';
      case 'PAID': return 'text-emerald-600 bg-emerald-50';
      case 'SHIPPED': return 'text-blue-600 bg-blue-50';
      case 'DELIVERED': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-8">

      {/* Title Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">Dashboard Metrics</h1>
        <p className="text-xs text-slate-500 mt-1">Real-time overview of sleep orders, revenue volumes, and catalog status.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => {
          const IconComp = m.icon;
          return (
            <div key={m.name} className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">{m.name}</p>
                <p className="text-xl sm:text-2xl font-black text-slate-900">{m.value}</p>
              </div>
              <div className={`p-3 rounded-xl border ${m.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed metrics & recent orders list */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Recent Orders table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-800">
              Recent Order Bookings
            </h2>
            <Link href="/orders" className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
              View all orders <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">No orders have been booked on the platform yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                    <th className="py-2.5 px-3">Order ID</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Total Paid</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-3 font-mono text-[10px] text-slate-500 font-bold max-w-[100px] truncate">{ord.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-800">{ord.user?.name || 'Guest User'}</td>
                      <td className="py-3 px-3 font-black text-indigo-600">₹{Number(ord.totalAmount).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${getStatusColor(ord.status)}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-slate-400 flex items-center justify-end gap-1 font-semibold text-[10px] mt-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Support helper side block */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
              Postural Analysis Specs
            </h3>
            <div className="space-y-3.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Average Order Value:</span>
                <span className="font-bold text-slate-800">₹{Math.round(averageOrderValue).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Database Client:</span>
                <span className="font-mono text-indigo-600 font-semibold">Prisma PostgreSQL</span>
              </div>
              <div className="flex justify-between">
                <span>Cloud Image uploads:</span>
                <span className="text-slate-700 font-bold">Disk-Mock Enabled</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-center">
            <p className="text-xs font-bold text-indigo-600">Locked Gated Middleware</p>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Enterprise management dashboard is secured behind strict route middleware gates.</p>
          </div>
        </div>

      </div>

    </div>
  );
}
