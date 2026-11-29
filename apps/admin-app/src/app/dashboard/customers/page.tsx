'use client';

import { useEffect, useState } from 'react';
import { DetailsModal } from '@/components/details-modal';
import { Building2, User, Phone, Mail, Calendar, MapPin } from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/customers', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        console.error('Failed to fetch customers:', response.status);
        setCustomers([]);
        return;
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const openDetailsModal = (customer: any) => {
    setSelectedCustomer(customer);
    setDetailsModalOpen(true);
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading customers...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
          Customers & Patient Accounts
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
          Manage customer accounts and inspect their assigned pharmacy branch routing.
        </p>
      </div>

      {/* Mobile Card View */}
      {isMobile && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {customers.map((customer) => (
            <div
              key={customer.id}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                    {customer.full_name || 'Not set'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {customer.email}
                  </div>
                </div>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: customer.is_active ? 'var(--accent-soft)' : 'rgba(239, 68, 68, 0.1)',
                    color: customer.is_active ? 'var(--accent)' : '#ef4444',
                  }}
                >
                  {customer.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div style={{ fontSize: 12, color: 'var(--brand)', fontWeight: 700, marginBottom: 10 }}>
                Routed Branch: {customer.mapped_store ? `${customer.mapped_store.name} (${customer.mapped_store.code})` : 'Auto-Routed on Order'}
              </div>

              <button
                onClick={() => openDetailsModal(customer)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--text)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Desktop Table View */}
      {!isMobile && (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: 'var(--shadow)',
          }}
        >
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Customer Name</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Email</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Phone</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Routed Store Branch</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text)' }}>
                      {customer.full_name || 'Not set'}
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>
                      {customer.email}
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text)' }}>
                      {customer.phone || '—'}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>
                      {customer.mapped_store ? `${customer.mapped_store.name} (${customer.mapped_store.code})` : 'Auto-Routed on Order'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 700,
                          background: customer.is_active ? 'var(--accent-soft)' : 'rgba(239, 68, 68, 0.1)',
                          color: customer.is_active ? 'var(--accent)' : '#ef4444',
                        }}
                      >
                        {customer.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => openDetailsModal(customer)}
                        style={{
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
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      <DetailsModal
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedCustomer(null);
        }}
        title="Customer Profile Details"
        size="md"
      >
        {selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Full Name
                </label>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{selectedCustomer.full_name || 'Not set'}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Email Address
                </label>
                <div style={{ fontSize: 14, color: 'var(--text)' }}>{selectedCustomer.email}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Phone Number
                </label>
                <div style={{ fontSize: 14, color: 'var(--text)' }}>{selectedCustomer.phone || '—'}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Routed Store Branch
                </label>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--brand)' }}>
                  {selectedCustomer.mapped_store ? `${selectedCustomer.mapped_store.name} (${selectedCustomer.mapped_store.code})` : 'Auto-Routed on Order'}
                </div>
              </div>
            </div>
          </div>
        )}
      </DetailsModal>
    </div>
  );
}
