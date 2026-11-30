'use client';

import { useEffect, useState } from 'react';
import { DetailsModal } from '@/components/details-modal';
import { CreditCard, Filter, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [statusFilter, selectedStoreFilter]);

  const fetchStores = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;
      const [storesRes, meRes] = await Promise.all([
        fetch('/api/admin/stores', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        setUserRole(me.role || 'admin');
      }
      if (storesRes.ok) {
        const data = await storesRes.json();
        setStores(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    }
  };

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (selectedStoreFilter !== 'all') params.append('store_id', selectedStoreFilter);

      const url = `/api/admin/payments?${params.toString()}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!response.ok) {
        console.error('Failed to fetch payments:', response.status);
        setPayments([]);
        return;
      }
      
      const data = await response.json();
      setPayments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const openDetailsModal = (payment: any) => {
    setSelectedPayment(payment);
    setDetailsModalOpen(true);
  };

  const handleReverifyPayment = async (paymentId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/payments/${paymentId}/verify`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message || 'Payment status updated successfully');
        fetchPayments();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to verify payment');
      }
    } catch (error) {
      console.error('Failed to reverify payment:', error);
      alert('Failed to verify payment');
    }
  };

  const formatCurrency = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
        return { background: 'var(--accent-soft)', color: 'var(--accent)' };
      case 'pending':
        return { background: 'rgba(234, 179, 8, 0.1)', color: '#eab308' };
      case 'failed':
        return { background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' };
      default:
        return { background: 'var(--surface-2)', color: 'var(--text-muted)' };
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading payments...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Payments & Transactions
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Monitor branch payment transactions, Paystack webhooks, and verification status.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Store Branch Filter - Only visible for Super Admin */}
          {userRole === 'super_admin' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 10 }}>
              <Filter size={15} style={{ color: 'var(--brand)' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Store:</span>
              <select
                value={selectedStoreFilter}
                onChange={(e) => setSelectedStoreFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', outline: 'none' }}
              >
                <option value="all">All Stores (Platform Overall)</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: 13,
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {payments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <CreditCard size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>No payments found</div>
          <div style={{ fontSize: 14, marginTop: 4 }}>No payment transactions have been recorded for this selection yet.</div>
        </div>
      ) : (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Reference</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Order Code</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Store Branch</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Amount</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const badge = getStatusColor(payment.status);
                  const storeInfo = payment.orders?.stores;
                  return (
                    <tr key={payment.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>
                        {payment.reference || payment.id.substring(0, 10)}
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text)' }}>
                        {payment.orders?.code ? `#${payment.orders.code}` : '—'}
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>
                        {storeInfo ? `${storeInfo.name} (${storeInfo.code})` : 'Main Branch'}
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--text)' }}>
                        {formatCurrency(payment.amount_kobo)}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: badge.background, color: badge.color, textTransform: 'capitalize' }}>
                          {payment.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button onClick={() => openDetailsModal(payment)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>View</button>
                          <button onClick={() => handleReverifyPayment(payment.id)} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: 'var(--brand-soft)', color: 'var(--brand)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Verify</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <DetailsModal isOpen={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} title="Payment Transaction Details" size="md">
        {selectedPayment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Reference</div><div style={{ fontSize: 15, fontWeight: 800 }}>{selectedPayment.reference}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Amount</div><div style={{ fontSize: 14, fontWeight: 700 }}>{formatCurrency(selectedPayment.amount_kobo)}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Status</div><div style={{ fontSize: 14, fontWeight: 700, textTransform: 'capitalize' }}>{selectedPayment.status}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Created At</div><div style={{ fontSize: 14, fontWeight: 700 }}>{new Date(selectedPayment.created_at).toLocaleString()}</div></div>
          </div>
        )}
      </DetailsModal>
    </div>
  );
}
