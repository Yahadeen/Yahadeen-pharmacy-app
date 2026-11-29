'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  AlertTriangle,
  Users,
  UserCheck,
  PlusCircle,
  Package,
  Boxes,
  BarChart3,
  ChevronRight,
  CheckCircle2,
  Truck,
  XCircle,
  Bell,
  TrendingUp,
  RefreshCw,
  Building2,
  Filter,
} from 'lucide-react';
import { ensureFreshAccessToken } from '@/lib/auth-token';

interface OrderItem {
  id: string;
  code: string;
  customer_id: string;
  status: string;
  total_kobo: number;
  created_at: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  created_at: string;
  is_read: boolean;
}

interface ProductItem {
  id: string;
  name: string;
  stock_quantity: number;
  price_kobo: number;
  category_name?: string;
}

interface StoreItem {
  id: string;
  name: string;
  code: string;
  city: string;
  is_active: boolean;
  remittance_percentage: number;
}

export default function DashboardOverview() {
  const router = useRouter();
  const [stats, setStats] = useState({
    total_revenue_kobo: 0,
    total_orders: 0,
    pending_orders: 0,
    low_stock_count: 0,
    active_customers: 0,
    active_attendants: 0,
  });
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<NotificationItem[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userRole, setUserRole] = useState<string>('admin');
  const [userStoreId, setUserStoreId] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    const token = await ensureFreshAccessToken();
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };

      const storeQuery = selectedStoreFilter !== 'all' ? `&store_id=${selectedStoreFilter}` : '';

      const [statsRes, ordersRes, notifsRes, lowStockRes, storesRes, meRes] = await Promise.allSettled([
        fetch(`/api/admin/stats?${storeQuery}`, { headers }),
        fetch(`/api/orders?limit=6${storeQuery}`, { headers }),
        fetch(`/api/notifications?limit=5${storeQuery}`, { headers }),
        fetch(`/api/admin/reports?type=low_stock${storeQuery}`, { headers }),
        fetch('/api/admin/stores', { headers }),
        fetch('/api/me', { headers }),
      ]);

      if (meRes.status === 'fulfilled' && meRes.value.ok) {
        const meData = await meRes.value.json();
        setUserRole(meData.role || 'admin');
        setUserStoreId(meData.store_id || null);
      }

      if (storesRes.status === 'fulfilled' && storesRes.value.ok) {
        const storesData = await storesRes.value.json();
        setStores(Array.isArray(storesData) ? storesData : []);
      }

      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const statsData = await statsRes.value.json();
        setStats(statsData);
      } else if (statsRes.status === 'fulfilled' && statsRes.value.status === 401) {
        router.push('/login');
        return;
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) {
        const ordersData = await ordersRes.value.json();
        setRecentOrders(Array.isArray(ordersData) ? ordersData : ordersData.items || []);
      }

      if (notifsRes.status === 'fulfilled' && notifsRes.value.ok) {
        const notifsData = await notifsRes.value.json();
        setRecentNotifications(Array.isArray(notifsData) ? notifsData : notifsData.items || []);
      }

      if (lowStockRes.status === 'fulfilled' && lowStockRes.value.ok) {
        const lowStockData = await lowStockRes.value.json();
        const items = Array.isArray(lowStockData) ? lowStockData : [];
        const low = items.slice(0, 5).map((item: { product_id: string; product_name: string; current_quantity: number }) => ({
          id: item.product_id,
          name: item.product_name,
          stock_quantity: item.current_quantity,
          price_kobo: 0,
        }));
        setLowStockProducts(low);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedStoreFilter, router]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const formatCurrency = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const formatDate = (isoStr: string) => {
    if (!isoStr) return '—';
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
      case 'confirmed':
        return { label: 'Confirmed', bg: 'rgba(16, 191, 65, 0.15)', color: '#10BF41', icon: CheckCircle2 };
      case 'preparing':
      case 'packed':
        return { label: 'Processing', bg: 'rgba(0, 88, 236, 0.15)', color: '#0058EC', icon: Package };
      case 'out_for_delivery':
      case 'picked_up':
        return { label: 'In Transit', bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', icon: Truck };
      case 'delivered':
        return { label: 'Delivered', bg: 'rgba(16, 191, 65, 0.2)', color: '#10BF41', icon: CheckCircle2 };
      case 'cancelled':
      case 'payment_failed':
        return { label: 'Cancelled', bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', icon: XCircle };
      case 'pending_payment':
      default:
        return { label: 'Pending Payment', bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', icon: Clock };
    }
  };

  const assignedStore = userStoreId ? stores.find((s) => s.id === userStoreId) || null : null;

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16 }}>
        <RefreshCw className="animate-spin" style={{ width: 32, height: 32, color: 'var(--brand)' }} />
        <div style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 500 }}>Loading pharmacy overview...</div>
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
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
          background: 'linear-gradient(135deg, rgba(0, 54, 182, 0.1) 0%, rgba(16, 191, 65, 0.08) 100%)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: '24px 28px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: 'var(--text)', letterSpacing: '-0.02em' }}>
              Dashboard Overview
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 20,
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
              Live Sync
            </span>
            {userRole !== 'super_admin' && assignedStore && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: 'var(--brand-soft)',
                  color: 'var(--brand)',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <Building2 size={13} />
                {assignedStore.name}
              </span>
            )}
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            {userRole === 'super_admin'
              ? 'Multi-branch platform control tower & store metrics.'
              : assignedStore
                ? `${assignedStore.name} branch operations & order queue.`
                : 'Personalized store branch operations & order queue.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Store Branch Filter Dropdown */}
          {userRole === 'super_admin' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '1px solid var(--border)', padding: '8px 14px', borderRadius: 12 }}>
              <Filter size={15} style={{ color: 'var(--brand)' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Store:</span>
              <select
                value={selectedStoreFilter}
                onChange={(e) => setSelectedStoreFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', outline: 'none' }}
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
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 12,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
            }}
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}
        className="page-stats"
      >
        {/* Total Revenue */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Total Revenue
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--brand-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}>
            {formatCurrency(stats.total_revenue_kobo)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-dim)' }}>
            <TrendingUp size={14} style={{ color: 'var(--accent)' }} />
            <span>Verified earnings</span>
          </div>
        </div>

        {/* Total Orders */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Total Orders
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              <ShoppingBag size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}>
            {stats.total_orders}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Completed & active orders</div>
        </div>

        {/* Pending Queue */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Pending Queue
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#f59e0b', lineHeight: 1.1, marginBottom: 8 }}>
            {stats.pending_orders}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Requires staff fulfillment</div>
        </div>

        {/* Low Stock Items */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Low Stock Items
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: stats.low_stock_count > 0 ? '#ef4444' : 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}>
            {stats.low_stock_count}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Items below threshold</div>
        </div>

        {/* Active Customers */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Customers
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--brand-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>
              <Users size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}>
            {stats.active_customers}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Registered mobile users</div>
        </div>

        {/* Staff Members */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Pharmacy Staff
            </span>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              <UserCheck size={20} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}>
            {stats.active_attendants}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Active counter staff</div>
        </div>
      </div>

      {/* Super Admin Store Branches Grid Showcase */}
      {userRole === 'super_admin' && stores.length > 0 && selectedStoreFilter === 'all' && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', margin: 0 }}>Partnered Stores Overview</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>Live performance across physical pharmacy branches</p>
            </div>
            <button onClick={() => router.push('/dashboard/stores')} style={{ background: 'none', border: 'none', color: 'var(--brand)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              Manage Stores →
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {stores.map((s) => (
              <div key={s.id} onClick={() => setSelectedStoreFilter(s.id)} style={{ padding: 18, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', background: 'var(--brand-soft)', padding: '3px 8px', borderRadius: 8 }}>{s.code}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: s.is_active ? 'var(--accent)' : '#ef4444' }}>{s.is_active ? 'Active' : 'Inactive'}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)' }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.city} · Remittance: {s.remittance_percentage}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions Hub */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: 24,
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text)' }}>
              Quick Management Shortcuts
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Direct access to primary administrative workflows
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          <div
            onClick={() => router.push('/dashboard/products')}
            style={{
              padding: 16,
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PlusCircle size={22} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Add Product</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Catalog & pricing</div>
            </div>
          </div>

          <div
            onClick={() => router.push('/dashboard/orders')}
            style={{
              padding: 16,
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={22} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>View Orders Queue</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Fulfillment & status</div>
            </div>
          </div>

          <div
            onClick={() => router.push('/dashboard/inventory')}
            style={{
              padding: 16,
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Boxes size={22} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Check Inventory</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stock movements</div>
            </div>
          </div>

          <div
            onClick={() => router.push('/dashboard/reports')}
            style={{
              padding: 16,
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart3 size={22} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Sales & Analytics</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Financial reports</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders & Alerts Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 24 }} className="page-grid">
        {/* Left Column: Recent Orders */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text)' }}>Recent Customer Orders</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>Latest purchases across web & mobile apps</p>
            </div>
            <button
              onClick={() => router.push('/dashboard/orders')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                background: 'transparent',
                border: 'none',
                color: 'var(--brand)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              View All <ChevronRight size={16} />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', background: 'var(--surface-2)', borderRadius: 12 }}>
              <ShoppingBag size={36} style={{ marginBottom: 10, opacity: 0.5 }} />
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>No orders placed yet</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Orders from customers will appear here in real-time.</div>
            </div>
          ) : (
            <div className="table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Order Code</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Status</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Date</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Total</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const statusInfo = getStatusBadge(order.status);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <tr key={order.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                        <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--brand)' }}>
                          #{order.code}
                        </td>
                        <td style={{ padding: '14px 12px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '4px 10px',
                              borderRadius: 20,
                              background: statusInfo.bg,
                              color: statusInfo.color,
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            <StatusIcon size={13} />
                            {statusInfo.label}
                          </span>
                        </td>
                        <td style={{ padding: '14px 12px', color: 'var(--text-muted)', fontSize: 13 }}>
                          {formatDate(order.created_at)}
                        </td>
                        <td style={{ padding: '14px 12px', fontWeight: 800, color: 'var(--text)' }}>
                          {formatCurrency(order.total_kobo)}
                        </td>
                        <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                          <button
                            onClick={() => router.push('/dashboard/orders')}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 8,
                              border: '1px solid var(--border)',
                              background: 'var(--surface-2)',
                              color: 'var(--text)',
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Details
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

        {/* Right Column: Alerts & Notifications Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Low Stock Watchlist */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: 22,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={18} style={{ color: '#ef4444' }} />
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: 'var(--text)' }}>
                  Low Stock Watchlist
                </h3>
              </div>
              <button
                onClick={() => router.push('/dashboard/inventory')}
                style={{ background: 'none', border: 'none', color: 'var(--brand)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                Restock
              </button>
            </div>

            {lowStockProducts.length === 0 ? (
              <div style={{ padding: '16px', borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent)', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} /> All medicines are adequately stocked.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Stock: {p.stock_quantity} remaining</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: 12 }}>
                      Low
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* System Notifications */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: 22,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} style={{ color: 'var(--brand)' }} />
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: 'var(--text)' }}>
                  System Notifications
                </h3>
              </div>
              <button
                onClick={() => router.push('/dashboard/notifications')}
                style={{ background: 'none', border: 'none', color: 'var(--brand)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                View All
              </button>
            </div>

            {recentNotifications.length === 0 ? (
              <div style={{ padding: '20px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No recent system notifications.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {recentNotifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>{n.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.4 }}>{n.message}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 6 }}>{formatDate(n.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
