'use client';

import { useEffect, useState } from 'react';
import { FormModal } from '@/components/form-modal';
import { DetailsModal } from '@/components/details-modal';
import { Filter, Plus, UserCog } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function AttendantsPage() {
  const [attendants, setAttendants] = useState<any[]>([]);
  const [invites, setInvites] = useState<any[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAttendant, setSelectedAttendant] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    department: '',
    store_id: '',
  });
  const [editFormData, setEditFormData] = useState({
    email: '',
    full_name: '',
    phone: '',
    store_id: '',
  });
  const [inviteSuccessModalOpen, setInviteSuccessModalOpen] = useState(false);
  const [createdInviteCode, setCreatedInviteCode] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchAttendants();
    fetchInvites();
    fetchStores();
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

  const fetchAttendants = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const storeQuery = selectedStoreFilter !== 'all' ? `?store_id=${selectedStoreFilter}` : '';
      const response = await fetch(`/api/admin/attendants${storeQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        setAttendants([]);
        return;
      }
      const data = await response.json();
      setAttendants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch attendants:', error);
      setAttendants([]);
    }
  };

  const fetchInvites = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const storeQuery = selectedStoreFilter !== 'all' ? `&store_id=${selectedStoreFilter}` : '';
      const response = await fetch(`/api/admin/invites?role=attendant${storeQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        setInvites([]);
        return;
      }
      const data = await response.json();
      setInvites(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch invites:', error);
      setInvites([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAttendant = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/invites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...formData, role: 'attendant' }),
      });
      if (response.ok) {
        const data = await response.json();
        setCreateModalOpen(false);
        setFormData({ email: '', department: '', store_id: '' });
        setCreatedInviteCode(data.invite_code);
        setInviteSuccessModalOpen(true);
        fetchInvites();
      } else {
        const errData = await response.json().catch(() => ({}));
        setInviteError(errData.error || 'Failed to create attendant invite');
      }
    } catch (error) {
      console.error('Failed to create invite:', error);
      setInviteError('Failed to create attendant invite');
    }
  };

  const toggleAttendantStatus = async (attendantId: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/attendants/${attendantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      });
      if (response.ok) {
        fetchAttendants();
      }
    } catch (error) {
      console.error('Failed to toggle attendant status:', error);
    }
  };

  const openDetailsModal = (attendant: any) => {
    setSelectedAttendant(attendant);
    setDetailsModalOpen(true);
  };

  const openEditModal = (attendant: any) => {
    setSelectedAttendant(attendant);
    setEditFormData({
      email: attendant.email,
      full_name: attendant.full_name || '',
      phone: attendant.phone || '',
      store_id: attendant.store_id || '',
    });
    setEditModalOpen(true);
  };

  const handleUpdateAttendant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/attendants/${selectedAttendant.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      });
      if (response.ok) {
        setEditModalOpen(false);
        setSelectedAttendant(null);
        fetchAttendants();
      }
    } catch (error) {
      console.error('Failed to update attendant:', error);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading attendants...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Pharmacy Attendants
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Manage counter staff, order queue handlers, and branch assignments.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Store Filter - Only visible for Super Admin */}
          {userRole === 'super_admin' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 10 }}>
              <Filter size={15} style={{ color: 'var(--brand)' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Branch:</span>
              <select
                value={selectedStoreFilter}
                onChange={(e) => setSelectedStoreFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', outline: 'none' }}
              >
                <option value="all">All Store Branches</option>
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
              setFormData({ email: '', department: '', store_id: selectedStoreFilter !== 'all' ? selectedStoreFilter : '' });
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
            <Plus size={16} /> Invite Attendant
          </button>
        </div>
      </div>

      {/* Pending Invites Section */}
      {invites.length > 0 && (
        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px', color: 'var(--text)' }}>
            Pending Attendant Invites ({invites.length})
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            {invites.map((invite) => {
              const storeName = stores.find((s) => s.id === invite.store_id)?.name || 'General';
              return (
                <div key={invite.id} style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{invite.email}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Store Branch: <span style={{ fontWeight: 700, color: 'var(--brand)' }}>{storeName}</span></div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Code: {invite.code}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Attendants Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: 'var(--text)' }}>
          Active Counter Attendants ({attendants.length})
        </h2>

        {attendants.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            No attendants found for this branch selection.
          </div>
        ) : (
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Attendant Name</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Email</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Assigned Branch</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendants.map((attendant) => {
                  const assignedStore = stores.find((s) => s.id === attendant.store_id);
                  return (
                    <tr key={attendant.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--text)' }}>
                        {attendant.full_name || 'Not Set'}
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-muted)' }}>{attendant.email}</td>
                      <td style={{ padding: '14px 12px', color: 'var(--brand)', fontWeight: 700 }}>
                        {assignedStore ? `${assignedStore.name} (${assignedStore.code})` : 'Unassigned Branch'}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: attendant.is_active ? 'var(--accent-soft)' : 'var(--surface-2)', color: attendant.is_active ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {attendant.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button onClick={() => openDetailsModal(attendant)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>View</button>
                          <button onClick={() => openEditModal(attendant)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Edit</button>
                          <button onClick={() => toggleAttendantStatus(attendant.id, attendant.is_active)} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: attendant.is_active ? 'rgba(239,68,68,0.1)' : 'var(--brand-soft)', color: attendant.is_active ? '#ef4444' : 'var(--brand)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                            {attendant.is_active ? 'Disable' : 'Enable'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      <FormModal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Invite Counter Attendant" size="md">
        <form onSubmit={handleCreateAttendant} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {inviteError && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 13, fontWeight: 600 }}>{inviteError}</div>}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Email Address *</label>
            <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="attendant@yahadeen.ng" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Assign Store Branch *</label>
            <select required value={formData.store_id} onChange={(e) => setFormData({ ...formData, store_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="">-- Select Store Branch --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setCreateModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Send Invite</button>
          </div>
        </form>
      </FormModal>

      {/* Success Modal */}
      <FormModal isOpen={inviteSuccessModalOpen} onClose={() => setInviteSuccessModalOpen(false)} title="Attendant Invitation Sent" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
            The invitation email has been sent successfully. Share this invite code with the attendant for app sign-up:
          </p>
          <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', marginBottom: 4 }}>INVITE CODE</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--brand)', letterSpacing: 2 }}>{createdInviteCode}</div>
          </div>
          <button type="button" onClick={() => { navigator.clipboard.writeText(createdInviteCode); alert('Invite code copied!'); }} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
            Copy Code
          </button>
        </div>
      </FormModal>

      {/* View Modal */}
      <DetailsModal isOpen={detailsModalOpen} onClose={() => { setDetailsModalOpen(false); setSelectedAttendant(null); }} title="Attendant Details" size="md">
        {selectedAttendant && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Full Name</div><div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{selectedAttendant.full_name || 'Not set'}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Email</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{selectedAttendant.email}</div></div>
          </div>
        )}
      </DetailsModal>

      {/* Edit Modal */}
      <FormModal isOpen={editModalOpen} onClose={() => { setEditModalOpen(false); setSelectedAttendant(null); }} title="Edit Attendant" size="md">
        <form onSubmit={handleUpdateAttendant} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Full Name *</label><input type="text" required value={editFormData.full_name} onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div><label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Assign Store Branch</label><select value={editFormData.store_id} onChange={(e) => setEditFormData({ ...editFormData, store_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}><option value="">-- Unassigned --</option>{stores.map((s) => (<option key={s.id} value={s.id}>{s.name} ({s.code})</option>))}</select></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}><button type="button" onClick={() => setEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button><button type="submit" style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Update Attendant</button></div>
        </form>
      </FormModal>
    </div>
  );
}
