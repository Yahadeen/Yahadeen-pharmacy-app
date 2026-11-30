'use client';

import { useEffect, useState } from 'react';
import { FormModal } from '@/components/form-modal';
import { DetailsModal } from '@/components/details-modal';
import { Truck, Plus, Filter } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function DeliveryFeesPage() {
  const [deliveryFees, setDeliveryFees] = useState<any[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    base_fee_naira: '',
    fee_per_km_naira: '',
    free_delivery_threshold_naira: '',
    city: '',
    state: '',
    is_active: true,
    store_id: '',
  });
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
    fetchDeliveryFees();
  }, [selectedStoreFilter]);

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

  const fetchDeliveryFees = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const storeQuery = selectedStoreFilter !== 'all' ? `?store_id=${selectedStoreFilter}` : '';
      const response = await fetch(`/api/admin/delivery-fees${storeQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!response.ok) {
        console.error('Failed to fetch delivery fees:', response.status);
        setDeliveryFees([]);
        return;
      }
      
      const data = await response.json();
      setDeliveryFees(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch delivery fees:', error);
      setDeliveryFees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/delivery-fees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          base_fee_naira: parseInt(formData.base_fee_naira),
          fee_per_km_naira: parseInt(formData.fee_per_km_naira),
          free_delivery_threshold_naira: parseInt(formData.free_delivery_threshold_naira),
          store_id: formData.store_id || (selectedStoreFilter !== 'all' ? selectedStoreFilter : null),
        }),
      });
      
      if (response.ok) {
        setCreateModalOpen(false);
        setFormData({
          name: '',
          description: '',
          base_fee_naira: '',
          fee_per_km_naira: '',
          free_delivery_threshold_naira: '',
          city: '',
          state: '',
          is_active: true,
          store_id: '',
        });
        fetchDeliveryFees();
      } else {
        alert('Failed to create delivery fee');
      }
    } catch (error) {
      console.error('Failed to create delivery fee:', error);
      alert('Failed to create delivery fee');
    }
  };

  const handleUpdateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/delivery-fees/${selectedFee.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          base_fee_naira: parseInt(formData.base_fee_naira),
          fee_per_km_naira: parseInt(formData.fee_per_km_naira),
          free_delivery_threshold_naira: parseInt(formData.free_delivery_threshold_naira),
          store_id: formData.store_id || null,
        }),
      });
      
      if (response.ok) {
        setEditModalOpen(false);
        setSelectedFee(null);
        setFormData({
          name: '',
          description: '',
          base_fee_naira: '',
          fee_per_km_naira: '',
          free_delivery_threshold_naira: '',
          city: '',
          state: '',
          is_active: true,
          store_id: '',
        });
        fetchDeliveryFees();
      } else {
        alert('Failed to update delivery fee');
      }
    } catch (error) {
      console.error('Failed to update delivery fee:', error);
      alert('Failed to update delivery fee');
    }
  };

  const openEditModal = (fee: any) => {
    setSelectedFee(fee);
    setFormData({
      name: fee.name,
      description: fee.description || '',
      base_fee_naira: fee.base_fee_naira.toString(),
      fee_per_km_naira: fee.fee_per_km_naira.toString(),
      free_delivery_threshold_naira: fee.free_delivery_threshold_naira.toString(),
      city: fee.city || '',
      state: fee.state || '',
      is_active: fee.is_active,
      store_id: fee.store_id || '',
    });
    setEditModalOpen(true);
  };

  const toggleStatus = async (feeId: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/delivery-fees/${feeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      });
      
      if (response.ok) {
        fetchDeliveryFees();
      }
    } catch (error) {
      console.error('Failed to toggle delivery fee status:', error);
    }
  };

  const formatCurrency = (naira: number) => {
    return `₦${naira.toFixed(2)}`;
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading delivery fees...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Delivery Pricing & Fees
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Configure distance-based dispatch fees and delivery rules per store branch.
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

          <button
            onClick={() => {
              setFormData({ name: '', description: '', base_fee_naira: '', fee_per_km_naira: '', free_delivery_threshold_naira: '', city: '', state: '', is_active: true, store_id: selectedStoreFilter !== 'all' ? selectedStoreFilter : '' });
              setCreateModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--brand)',
              color: 'white',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            <Plus size={16} /> Add Fee Rule
          </button>
        </div>
      </div>

      {deliveryFees.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <Truck size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>No delivery fee rules found</div>
          <div style={{ fontSize: 14, marginTop: 4 }}>No delivery pricing rules have been configured for this branch yet.</div>
        </div>
      ) : (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Rule Name</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Store Branch</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Location</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Base Fee</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Per KM</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Free Threshold</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deliveryFees.map((fee) => {
                  const storeInfo = fee.stores;
                  return (
                    <tr key={fee.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text)' }}>{fee.name}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>
                        {storeInfo ? `${storeInfo.name} (${storeInfo.code})` : 'Global Rule'}
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{fee.city ? `${fee.city}, ${fee.state}` : 'All Locations'}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text)' }}>{formatCurrency(fee.base_fee_naira)}</td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{formatCurrency(fee.fee_per_km_naira)}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--text)' }}>{formatCurrency(fee.free_delivery_threshold_naira)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: fee.is_active ? 'var(--accent-soft)' : 'rgba(239, 68, 68, 0.1)', color: fee.is_active ? 'var(--accent)' : '#ef4444' }}>
                          {fee.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button onClick={() => openEditModal(fee)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Edit</button>
                          <button onClick={() => toggleStatus(fee.id, fee.is_active)} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: fee.is_active ? 'rgba(239,68,68,0.1)' : 'var(--brand-soft)', color: fee.is_active ? '#ef4444' : 'var(--brand)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                            {fee.is_active ? 'Disable' : 'Enable'}
                          </button>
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

      {/* Create Fee Modal */}
      <FormModal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Add Delivery Fee Rule" size="md">
        <form onSubmit={handleCreateFee} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Store Branch</label>
            <select
              value={formData.store_id}
              onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}
            >
              <option value="">-- Global Rule (All Stores) --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Name *</label><input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Standard Dispatch" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Base Fee (₦) *</label><input type="number" required min="0" value={formData.base_fee_naira} onChange={(e) => setFormData({ ...formData, base_fee_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Fee Per KM (₦) *</label><input type="number" required min="0" value={formData.fee_per_km_naira} onChange={(e) => setFormData({ ...formData, fee_per_km_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          </div>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Free Delivery Threshold (₦) *</label><input type="number" required min="0" value={formData.free_delivery_threshold_naira} onChange={(e) => setFormData({ ...formData, free_delivery_threshold_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setCreateModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Create Rule</button>
          </div>
        </form>
      </FormModal>

      {/* Edit Fee Modal */}
      <FormModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Delivery Fee Rule" size="md">
        <form onSubmit={handleUpdateFee} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Store Branch</label>
            <select
              value={formData.store_id}
              onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}
            >
              <option value="">-- Global Rule (All Stores) --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Name *</label><input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Base Fee (₦) *</label><input type="number" required min="0" value={formData.base_fee_naira} onChange={(e) => setFormData({ ...formData, base_fee_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Fee Per KM (₦) *</label><input type="number" required min="0" value={formData.fee_per_km_naira} onChange={(e) => setFormData({ ...formData, fee_per_km_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          </div>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Free Delivery Threshold (₦) *</label><input type="number" required min="0" value={formData.free_delivery_threshold_naira} onChange={(e) => setFormData({ ...formData, free_delivery_threshold_naira: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Update Rule</button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
