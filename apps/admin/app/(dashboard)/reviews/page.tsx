"use client";

import React, { useState, useEffect } from 'react';
import { MessageSquare, Loader2, RefreshCw, Star, CheckCircle2, ShieldAlert, Trash2 } from 'lucide-react';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
      } else {
        setError('Failed to load reviews.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const triggerStorefrontRevalidate = async () => {
    try {
      await fetch('http://localhost:3000/api/revalidate', { method: 'POST', mode: 'no-cors' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleApprove = async (id: string, currentApproved: boolean) => {
    setError('');
    setSuccess('');
    setSubmittingId(id);

    try {
      const res = await fetch('/api/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          approved: !currentApproved,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess(!currentApproved ? 'Review approved successfully!' : 'Review hidden successfully.');
        await loadReviews();
        await triggerStorefrontRevalidate();
      } else {
        setError(data.error || 'Failed to update review status.');
      }
    } catch (err) {
      console.error(err);
      setError('Network request error.');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to delete/discard this review permanently?')) return;
    setError('');
    setSuccess('');
    setSubmittingId(id);

    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess('Review discarded successfully.');
        await loadReviews();
        await triggerStorefrontRevalidate();
      } else {
        setError(data.error || 'Failed to delete review.');
      }
    } catch (err) {
      console.error(err);
      setError('Network deletion error.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-8">

      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-indigo-500" /> Review Moderation Control
          </h1>
          <p className="text-xs text-slate-500 mt-1">Approve, hide, or discard ratings and feedback submitted by mattress customers.</p>
        </div>
        <button
          onClick={loadReviews}
          className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 bg-white"
          title="Refresh reviews book"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-xs font-bold">
          ⚠ {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-4 rounded-xl text-xs font-bold flex gap-2 items-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{success}</span>
        </div>
      )}

      {/* Reviews Table card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100 mb-4">
          All Reviews ({reviews.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-xs text-slate-400 py-12 text-center">No reviews submitted on the platform yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4 text-center">Rating</th>
                  <th className="py-3 px-4">Comment</th>
                  <th className="py-3 px-4 text-center">Moderation Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {reviews.map((rev) => {
                  const isSubmitting = submittingId === rev.id;

                  return (
                    <tr key={rev.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-800 max-w-[150px] truncate">{rev.product?.name}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-700">{rev.user?.name || 'Verified Customer'}</p>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{rev.user?.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-0.5 text-brand-gold">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 max-w-[200px] truncate" title={rev.comment}>
                        "{rev.comment}"
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${
                          rev.approved
                            ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
                            : 'text-amber-600 bg-amber-50 border-amber-200'
                        }`}>
                          {rev.approved ? 'Approved' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => handleToggleApprove(rev.id, rev.approved)}
                          disabled={isSubmitting}
                          className={`px-3 py-1.5 border rounded-lg font-bold text-[10px] transition-all flex items-center gap-1 ${
                            rev.approved
                              ? 'border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white'
                              : 'border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                          }`}
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : rev.approved ? (
                            'Hide'
                          ) : (
                            'Approve'
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(rev.id)}
                          disabled={isSubmitting}
                          className="p-1.5 border border-slate-200 hover:border-red-500 hover:text-red-600 rounded-lg bg-white text-slate-400 transition-all"
                          title="Discard / Delete permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
