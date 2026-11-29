'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { CreditCard, ArrowLeft, Building2, CheckCircle2, Clock, MapPin, Phone, Mail, RefreshCw, ShieldCheck } from 'lucide-react';

interface RemittanceDetail {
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
    address: string;
    city: string;
    state: string;
    phone: string;
    email: string;
    remittance_percentage: number;
  };
}

export default function RemittanceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [remittance, setRemittance] = useState<RemittanceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchDetail = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        router.push('/login');
        return;
      }
      const res = await fetch(`/api/admin/remittances/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRemittance(data);
      }
    } catch (err) {
      console.error('Failed to fetch remittance detail:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDetail();
  }, [id, router]);

  const updateStatus = async (newStatus: 'paid' | 'verified') => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`/api/admin/remittances/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setRemittance(data);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`;
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <RefreshCw className="animate-spin" style={{ width: 32, height: 32, color: 'var(--brand)' }} />
      </div>
    );
  }

  if (!remittance) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
        <h2>Remittance record not found</h2>
        <button onClick={() => router.push('/dashboard/remittances')} style={{ marginTop: 12, padding: '10px 20px', borderRadius: 8, background: 'var(--brand)', color: '#fff', border: 'none', cursor: 'pointer' }}>
          Back to Remittances
        </button>
      </div>
    );
  }

  const isVerified = remittance.status === 'verified' || remittance.status === 'paid';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 1000, margin: '0 auto', width: '100%' }}>
      <button
        onClick={() => router.push('/dashboard/remittances')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 'none',
          color: 'var(--brand)',
          fontWeight: 700,
          cursor: 'pointer',
          alignSelf: 'flex-start',
          fontSize: 14,
        }}
      >
        <ArrowLeft size={16} /> Back to Remittances
      </button>

      {/* Header Banner */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 24,
          padding: 32,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', background: 'var(--brand-soft)', padding: '4px 10px', borderRadius: 12 }}>
              {remittance.stores?.code}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 700,
                color: isVerified ? 'var(--accent)' : '#f59e0b',
                background: isVerified ? 'var(--accent-soft)' : 'rgba(245, 158, 11, 0.15)',
                padding: '4px 10px',
                borderRadius: 12,
                textTransform: 'uppercase',
              }}
            >
              {isVerified ? <CheckCircle2 size={13} /> : <Clock size={13} />}
              {remittance.status}
            </span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: 'var(--text)', margin: '0 0 4px' }}>
            {remittance.stores?.name}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
            Generated on {formatDate(remittance.created_at)}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {remittance.status === 'pending' && (
            <button
              onClick={() => updateStatus('paid')}
              disabled={updating}
              style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: 'var(--brand)', color: '#FFFFFF', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              Mark as Paid
            </button>
          )}
          {remittance.status !== 'verified' && (
            <button
              onClick={() => updateStatus('verified')}
              disabled={updating}
              style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: 'var(--accent)', color: '#0F172A', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              Verify Remittance
            </button>
          )}
        </div>
      </div>

      {/* Remittance Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 16 }}>Financial Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Transactions Count:</span>
              <span style={{ fontWeight: 700, color: 'var(--text)' }}>{remittance.transaction_count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Remittance Rate:</span>
              <span style={{ fontWeight: 700, color: 'var(--text)' }}>{remittance.percentage}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'between', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 800, color: 'var(--text)' }}>Platform Share Due:</span>
              <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--brand)' }}>{formatCurrency(remittance.amount_kobo)}</span>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 16 }}>Branch Location</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MapPin size={16} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: 2 }} />
              <span>{remittance.stores?.address}, {remittance.stores?.city}, {remittance.stores?.state}</span>
            </div>
            {remittance.stores?.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                <span>{remittance.stores.phone}</span>
              </div>
            )}
            {remittance.stores?.email && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={16} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                <span>{remittance.stores.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
