'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Plus, DollarSign, Building2, CheckCircle2, Clock, ArrowRight, RefreshCw } from 'lucide-react';
import { FormModal } from '@/components/form-modal';

interface Remittance {
  id: string;
  store_id: string;
  amount_kobo: number;
  transaction_count: number;
  percentage: number;
  status: 'pending' | 'paid' | 'verified';
  paystack_reference: string | null;
  paid_at: string | null;
  created_at: string;
  stores?: {
    id: string;
    name: string;
    code: string;
    city: string;
  };
}

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function RemittancesPage() {
  const router = useRouter();
  const [remittances, setRemittances] = useState<Remittance[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        router.push('/login');
        return;
      }
      const [remitRes, storesRes] = await Promise.all([
        fetch('/api/admin/remittances', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/stores', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (remitRes.ok) {
        const data = await remitRes.json();
        setRemittances(Array.isArray(data) ? data : []);
      }
      if (storesRes.ok) {
        const data = await storesRes.json();
        setStores(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to fetch remittances data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  const handleGenerateRemittance = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/admin/remittances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ store_id: selectedStoreId }),
      });

      if (res.ok) {
        setModalOpen(false);
        setSelectedStoreId('');
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err.error || 'Failed to generate remittance request');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate remittance request');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`;

  const totalCollectedKobo = remittances
    .filter((r) => r.status === 'verified' || r.status === 'paid')
    .reduce((sum, r) => sum + r.amount_kobo, 0);

  const totalPendingKobo = remittances
    .filter((r) => r.status === 'pending')
    .reduce((sum, r) => sum + r.amount_kobo, 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <RefreshCw className="animate-spin" style={{ width: 32, height: 32, color: 'var(--brand)' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          background: 'linear-gradient(135deg, rgba(0, 54, 182, 0.1) 0%, rgba(16, 191, 65, 0.08) 100%)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: '24px 28px',
        }}
      >
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Store Remittances & Platform Fees
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Monitor dynamic percentage fee remittances from affiliated store branches based on transaction volume.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 20px',
            borderRadius: 12,
            border: 'none',
            background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0, 54, 182, 0.3)',
          }}
        >
          <Plus size={18} /> Generate Remittance Cycle
        </button>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Total Remitted / Paid</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--accent)' }}>{formatCurrency(totalCollectedKobo)}</div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>Verified platform percentage shares</div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Pending Remittances</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#f59e0b' }}>{formatCurrency(totalPendingKobo)}</div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>Outstanding branch collections</div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Total Cycles Recorded</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text)' }}>{remittances.length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>Across all active branch stores</div>
        </div>
      </div>

      {/* Remittances List Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', margin: '0 0 16px' }}>Remittance History</h2>

        {remittances.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <CreditCard size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>No remittance cycles generated yet</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Click "Generate Remittance Cycle" to calculate fees for any store.</div>
          </div>
        ) : (
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Store Branch</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Transactions</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Rate</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Amount Due</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px', fontWeight: 700, textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {remittances.map((remit) => {
                  const isVerified = remit.status === 'verified' || remit.status === 'paid';
                  return (
                    <tr key={remit.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--text)' }}>
                        {remit.stores?.name || 'Store Branch'} <span style={{ color: 'var(--brand)', fontSize: 12 }}>({remit.stores?.code})</span>
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-muted)' }}>
                        {remit.transaction_count} txns
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-muted)' }}>
                        {remit.percentage}%
                      </td>
                      <td style={{ padding: '14px 12px', fontWeight: 800, color: 'var(--text)' }}>
                        {formatCurrency(remit.amount_kobo)}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '4px 10px',
                            borderRadius: 20,
                            background: isVerified ? 'var(--accent-soft)' : 'rgba(245, 158, 11, 0.15)',
                            color: isVerified ? 'var(--accent)' : '#f59e0b',
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                          }}
                        >
                          {isVerified ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                          {remit.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                        <button
                          onClick={() => router.push(`/dashboard/remittances/${remit.id}`)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '6px 14px',
                            borderRadius: 8,
                            border: '1px solid var(--border)',
                            background: 'var(--surface-2)',
                            color: 'var(--text)',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          View Details <ArrowRight size={14} />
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

      {/* Generate Remittance Modal */}
      <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Store Remittance Cycle" size="md">
        <form onSubmit={handleGenerateRemittance} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {errorMsg && (
            <div style={{ padding: 12, borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 13, fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Select Store Branch *</label>
            <select
              required
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}
            >
              <option value="">-- Choose Store Branch --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
            This will automatically calculate the platform remittance percentage based on all completed transactions for this store branch.
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
            >
              {submitting ? 'Calculating...' : 'Calculate & Generate'}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
