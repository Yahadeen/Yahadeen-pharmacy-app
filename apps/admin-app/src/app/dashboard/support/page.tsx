'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SUPPORT_TICKET_STATUS_LABELS, SUPPORT_TICKET_PRIORITY_LABELS, SUPPORT_TICKET_STATUS_COLORS, SUPPORT_TICKET_PRIORITY_COLORS, type SupportTicket } from '@pharmago/shared';
import { Headphones, Filter, Search } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function SupportPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved' | 'closed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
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
    loadTickets();
  }, [filter, selectedStoreFilter]);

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
    } catch (e) {
      console.error('Failed to fetch stores:', e);
    }
  };

  const loadTickets = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      if (selectedStoreFilter !== 'all') params.append('store_id', selectedStoreFilter);

      const response = await fetch(`/api/support/tickets?${params.toString()}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket =>
    ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.ticket_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.orders?.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openTicket = (ticket: SupportTicket) => {
    router.push(`/dashboard/support/${ticket.id}`);
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading support tickets...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Support & Customer Tickets
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Manage customer inquiries, order issues, and branch support queues.
          </p>
        </div>
      </div>

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 16,
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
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

        <input
          type="text"
          placeholder="Search tickets by subject, ticket #, or order..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: 1,
            minWidth: 240,
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--surface-2)',
            color: 'var(--text)',
            fontSize: 14,
            outline: 'none',
          }}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          style={{
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--surface-2)',
            color: 'var(--text)',
            fontSize: 14,
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {filteredTickets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <Headphones size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>No support tickets found</div>
          <div style={{ fontSize: 14, marginTop: 4 }}>No customer support tickets match this store or status filter.</div>
        </div>
      ) : (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Ticket #</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Subject</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Store Branch</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Customer</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => {
                  const storeInfo = (ticket.orders as any)?.stores;
                  return (
                    <tr key={ticket.id} onClick={() => openTicket(ticket)} style={{ borderBottom: '1px solid var(--border)', fontSize: 14, cursor: 'pointer' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>{ticket.ticket_number}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text)' }}>{ticket.subject}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--brand)' }}>{storeInfo ? `${storeInfo.name} (${storeInfo.code})` : 'Main Branch'}</td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{ticket.customer?.full_name || ticket.customer?.email || 'Customer'}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: 'var(--surface-2)', color: 'var(--text)' }}>
                          {ticket.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <button onClick={(e) => { e.stopPropagation(); openTicket(ticket); }} style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Open</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
