'use client';

import { useEffect, useState } from 'react';
import { FormModal } from '@/components/form-modal';
import { DetailsModal } from '@/components/details-modal';
import { ConfirmModal } from '@/components/confirm-modal';
import { Building2, Shield, Plus, Mail, Copy, Check, Filter } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  code: string;
  city: string;
}

interface Invite {
  id: string;
  code: string;
  email: string;
  role: string;
  department?: string | null;
  store_id?: string | null;
  status?: string;
  is_used?: boolean;
  expires_at?: string;
}

const DEPARTMENT_OPTIONS = [
  'Executive',
  'Pharmacy',
  'Operations',
  'Sales',
  'Customer Support',
  'Finance',
  'Human Resources',
  'General',
];

const departmentOptionsFor = (current?: string | null) =>
  current && !DEPARTMENT_OPTIONS.includes(current)
    ? [...DEPARTMENT_OPTIONS, current]
    : DEPARTMENT_OPTIONS;

export default function AdminsPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    role: 'admin',
    department: '',
    store_id: '',
    access: {} as Record<string, { can_view: boolean; can_create: boolean; can_edit: boolean; can_delete: boolean }>,
  });
  const [editFormData, setEditFormData] = useState({
    email: '',
    full_name: '',
    phone: '',
    department: '',
    store_id: '',
  });
  const [inviteSuccessModalOpen, setInviteSuccessModalOpen] = useState(false);
  const [createdInviteCode, setCreatedInviteCode] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteEditOpen, setInviteEditOpen] = useState(false);
  const [selectedInvite, setSelectedInvite] = useState<Invite | null>(null);
  const [inviteEditForm, setInviteEditForm] = useState({
    email: '',
    role: 'admin',
    department: '',
    store_id: '',
  });
  const [inviteDeleteTarget, setInviteDeleteTarget] = useState<Invite | null>(null);
  const [inviteActionError, setInviteActionError] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchAdmins();
    fetchInvites();
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/stores', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStores(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/admins', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        setAdmins([]);
        return;
      }
      const data = await response.json();
      setAdmins(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch admins:', error);
      setAdmins([]);
    }
  };

  const fetchInvites = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/invites?role=admin', {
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

  const handleCreateAdmin = async (e: React.FormEvent) => {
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
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        setCreateModalOpen(false);
        setFormData({ email: '', role: 'admin', department: '', store_id: '', access: {} });
        setCreatedInviteCode(data.invite_code);
        setInviteSuccessModalOpen(true);
        fetchInvites();
      } else {
        const errData = await response.json().catch(() => ({}));
        setInviteError(errData.error || 'Failed to create invite');
      }
    } catch (error) {
      console.error('Failed to create invite:', error);
      setInviteError('Failed to create invite');
    }
  };

  const openEditInvite = (invite: Invite) => {
    setSelectedInvite(invite);
    setInviteEditForm({
      email: invite.email,
      role: invite.role,
      department: invite.department || '',
      store_id: invite.store_id || '',
    });
    setInviteActionError('');
    setInviteEditOpen(true);
  };

  const handleUpdateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvite) return;
    setInviteActionError('');
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/invites/${selectedInvite.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(inviteEditForm),
      });

      if (response.ok) {
        setInviteEditOpen(false);
        setSelectedInvite(null);
        fetchInvites();
      } else {
        const errData = await response.json().catch(() => ({}));
        setInviteActionError(errData.error || 'Failed to update invite');
      }
    } catch (error) {
      console.error('Failed to update invite:', error);
      setInviteActionError('Failed to update invite');
    }
  };

  const handleDeleteInvite = async () => {
    if (!inviteDeleteTarget) return;
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/invites/${inviteDeleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setInviteDeleteTarget(null);
        fetchInvites();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.error || 'Failed to delete invite');
      }
    } catch (error) {
      console.error('Failed to delete invite:', error);
      alert('Failed to delete invite');
    }
  };

  const handleRegenerateInvite = async (invite: Invite) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/invites/${invite.id}/regenerate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        alert(`New invite code for ${invite.email}: ${data.invite_code}`);
        fetchInvites();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.error || 'Failed to regenerate invite code');
      }
    } catch (error) {
      console.error('Failed to regenerate invite:', error);
      alert('Failed to regenerate invite code');
    }
  };

  const toggleAdminStatus = async (adminId: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/admins/${adminId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      });

      if (response.ok) {
        fetchAdmins();
      }
    } catch (error) {
      console.error('Failed to toggle admin status:', error);
    }
  };

  const openViewModal = (admin: any) => {
    setSelectedAdmin(admin);
    setViewModalOpen(true);
  };

  const openEditModal = (admin: any) => {
    setSelectedAdmin(admin);
    setEditFormData({
      email: admin.email,
      full_name: admin.full_name,
      phone: admin.phone,
      department: admin.admin_profiles?.[0]?.department || '',
      store_id: admin.store_id || '',
    });
    setEditModalOpen(true);
  };

  const handleUpdateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/admins/${selectedAdmin.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      });

      if (response.ok) {
        setEditModalOpen(false);
        setSelectedAdmin(null);
        setEditFormData({ email: '', full_name: '', phone: '', department: '', store_id: '' });
        fetchAdmins();
      }
    } catch (error) {
      console.error('Failed to update admin:', error);
    }
  };

  // Filter admins and invites by selected store
  const filteredAdmins = admins.filter((a) => {
    if (selectedStoreFilter === 'all') return true;
    return a.store_id === selectedStoreFilter;
  });

  const filteredInvites = invites.filter((i) => {
    if (selectedStoreFilter === 'all') return true;
    return i.store_id === selectedStoreFilter;
  });

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading admins...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Admin Management
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Manage store administrators, role assignments, and branch permissions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Store Filter Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 10 }}>
            <Filter size={15} style={{ color: 'var(--brand)' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Store:</span>
            <select
              value={selectedStoreFilter}
              onChange={(e) => setSelectedStoreFilter(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', outline: 'none' }}
            >
              <option value="all">All Stores (Platform-wide)</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              setFormData({ email: '', role: 'admin', department: '', store_id: selectedStoreFilter !== 'all' ? selectedStoreFilter : '', access: {} });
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
            <Plus size={16} /> Add Store Admin
          </button>
        </div>
      </div>

      {/* Pending Invites Section */}
      {filteredInvites.length > 0 && (
        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px', color: 'var(--text)' }}>
            Pending Invitations ({filteredInvites.length})
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            {filteredInvites.map((invite) => {
              const storeName = stores.find((s) => s.id === invite.store_id)?.name || 'General';
              const isExpired = invite.expires_at ? new Date(invite.expires_at).getTime() < now : false;
              return (
                <div key={invite.id} style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{invite.email}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Role: <span style={{ fontWeight: 700, color: 'var(--brand)' }}>{invite.role?.replace('_', ' ')}</span> · Store: {storeName}
                    {invite.department ? ` · ${invite.department}` : ''}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    Code: {invite.code}
                    {invite.expires_at && (
                      <span style={{ marginLeft: 8, color: isExpired ? '#ef4444' : 'var(--text-dim)', fontWeight: isExpired ? 700 : 400 }}>
                        {isExpired ? 'Expired' : `Expires ${new Date(invite.expires_at).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}`}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    {isExpired && (
                      <button
                        onClick={() => handleRegenerateInvite(invite)}
                        style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: 'var(--brand-soft)', color: 'var(--brand)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      >
                        Renew Code
                      </button>
                    )}
                    <button
                      onClick={() => openEditInvite(invite)}
                      style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setInviteDeleteTarget(invite)}
                      style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admins Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: 'var(--text)' }}>
          Active Store Administrators ({filteredAdmins.length})
        </h2>

        {filteredAdmins.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            No administrators found for this store selection.
          </div>
        ) : (
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Admin Name</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Email</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Role</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Store Branch</th>
                  <th style={{ padding: '12px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.map((admin) => {
                  const assignedStore = stores.find((s) => s.id === admin.store_id);
                  return (
                    <tr key={admin.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--text)' }}>
                        {admin.full_name || 'Not Set'}
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-muted)' }}>{admin.email}</td>
                      <td style={{ padding: '14px 12px', textTransform: 'capitalize', fontWeight: 600 }}>{admin.role?.replace('_', ' ')}</td>
                      <td style={{ padding: '14px 12px', color: 'var(--brand)', fontWeight: 700 }}>
                        {assignedStore ? `${assignedStore.name} (${assignedStore.code})` : 'All Branches (Super Admin)'}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: admin.is_active ? 'var(--accent-soft)' : 'var(--surface-2)', color: admin.is_active ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {admin.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button onClick={() => openViewModal(admin)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>View</button>
                          <button onClick={() => openEditModal(admin)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Edit</button>
                          <button onClick={() => toggleAdminStatus(admin.id, admin.is_active)} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: admin.is_active ? 'rgba(239,68,68,0.1)' : 'var(--brand-soft)', color: admin.is_active ? '#ef4444' : 'var(--brand)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                            {admin.is_active ? 'Disable' : 'Enable'}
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

      {/* Invite Admin Modal */}
      <FormModal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Invite Store Administrator" size="md">
        <form onSubmit={handleCreateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {inviteError && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 13, fontWeight: 600 }}>{inviteError}</div>}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Email Address *</label>
            <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="admin@yahadeen.ng" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} />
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

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Department</label>
            <select value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="">-- No Department --</option>
              {departmentOptionsFor(formData.department).map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Role *</label>
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="admin">Store Admin</option>
              <option value="super_admin">Super Admin (All Stores)</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setCreateModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Send Invite</button>
          </div>
        </form>
      </FormModal>

      {/* Invite Success Modal */}
      <FormModal isOpen={inviteSuccessModalOpen} onClose={() => setInviteSuccessModalOpen(false)} title="Admin Invitation Sent" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
            The invitation email has been sent successfully. Share this invite code with the administrator:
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
      <DetailsModal isOpen={viewModalOpen} onClose={() => { setViewModalOpen(false); setSelectedAdmin(null); }} title="Admin Details" size="md">
        {selectedAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Full Name</div><div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{selectedAdmin.full_name || 'Not set'}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Email</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{selectedAdmin.email}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Role</div><div style={{ fontSize: 14, color: 'var(--text)', textTransform: 'capitalize' }}>{selectedAdmin.role?.replace('_', ' ')}</div></div>
          </div>
        )}
      </DetailsModal>

      {/* Edit Modal */}
      <FormModal isOpen={editModalOpen} onClose={() => { setEditModalOpen(false); setSelectedAdmin(null); }} title="Edit Admin" size="md">
        <form onSubmit={handleUpdateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Full Name *</label><input type="text" required value={editFormData.full_name} onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div><label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Assign Store Branch</label><select value={editFormData.store_id} onChange={(e) => setEditFormData({ ...editFormData, store_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}><option value="">-- All Stores (Super Admin) --</option>{stores.map((s) => (<option key={s.id} value={s.id}>{s.name} ({s.code})</option>))}</select></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}><button type="button" onClick={() => setEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button><button type="submit" style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Update Admin</button></div>
        </form>
      </FormModal>

      {/* Edit Invite Modal */}
      <FormModal isOpen={inviteEditOpen} onClose={() => { setInviteEditOpen(false); setSelectedInvite(null); }} title="Edit Invitation" size="md">
        <form onSubmit={handleUpdateInvite} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {inviteActionError && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 13, fontWeight: 600 }}>{inviteActionError}</div>}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Email Address *</label>
            <input type="email" required value={inviteEditForm.email} onChange={(e) => setInviteEditForm({ ...inviteEditForm, email: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Assign Store Branch</label>
            <select value={inviteEditForm.store_id} onChange={(e) => setInviteEditForm({ ...inviteEditForm, store_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="">-- All Stores (Super Admin) --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Role *</label>
            <select value={inviteEditForm.role} onChange={(e) => setInviteEditForm({ ...inviteEditForm, role: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="admin">Store Admin</option>
              <option value="super_admin">Super Admin (All Stores)</option>
              {inviteEditForm.role === 'attendant' && <option value="attendant">Attendant</option>}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Department</label>
            <select value={inviteEditForm.department} onChange={(e) => setInviteEditForm({ ...inviteEditForm, department: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}>
              <option value="">-- No Department --</option>
              {departmentOptionsFor(inviteEditForm.department).map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => { setInviteEditOpen(false); setSelectedInvite(null); }} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Save Changes</button>
          </div>
        </form>
      </FormModal>

      {/* Delete Invite Confirmation */}
      <ConfirmModal
        open={!!inviteDeleteTarget}
        title="Delete Invitation?"
        message={inviteDeleteTarget ? `This will permanently delete the pending invite for ${inviteDeleteTarget.email}. They will no longer be able to sign up with code ${inviteDeleteTarget.code}.` : ''}
        confirmLabel="Delete Invite"
        cancelLabel="Cancel"
        destructive
        onCancel={() => setInviteDeleteTarget(null)}
        onConfirm={handleDeleteInvite}
      />
    </div>
  );
}
