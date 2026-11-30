'use client';

import { useEffect, useState } from 'react';
import { FormModal } from '@/components/form-modal';
import { DetailsModal } from '@/components/details-modal';
import { Package, Plus, Filter } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    brand: '',
    description: '',
    image_url: '',
    category_id: '',
    price_kobo: '',
    requires_prescription: false,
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
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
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
    } catch (e) {
      console.error('Failed to fetch stores:', e);
    }
  };

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/categories', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      
      if (response.ok) {
        const data = await response.json();
        setCategories(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const storeQuery = selectedStoreFilter !== 'all' ? `?store_id=${selectedStoreFilter}` : '';
      const response = await fetch(`/api/products${storeQuery}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      
      if (!response.ok) {
        console.error('Failed to fetch products:', response.status);
        setProducts([]);
        return;
      }
      
      const data = await response.json();
      if (data.items && Array.isArray(data.items)) {
        setProducts(data.items);
      } else if (Array.isArray(data)) {
        setProducts(data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString()}`;
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category?.name || '-';
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = search === '' || 
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.generic_name?.toLowerCase().includes(search.toLowerCase()) ||
      product.brand?.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = selectedCategory === '' || product.category_id === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          price_kobo: parseInt(formData.price_kobo) * 100,
          store_id: selectedStoreFilter !== 'all' ? selectedStoreFilter : undefined,
        }),
      });
      if (response.ok) {
        setCreateModalOpen(false);
        setFormData({
          name: '',
          generic_name: '',
          brand: '',
          description: '',
          image_url: '',
          category_id: '',
          price_kobo: '',
          requires_prescription: false,
        });
        setImagePreview(null);
        fetchProducts();
      }
    } catch (error) {
      console.error('Failed to create product:', error);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/products/${selectedProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          price_kobo: parseInt(formData.price_kobo) * 100,
        }),
      });
      if (response.ok) {
        setEditModalOpen(false);
        setSelectedProduct(null);
        fetchProducts();
      }
    } catch (error) {
      console.error('Failed to update product:', error);
    }
  };

  const openEditModal = (product: any) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      generic_name: product.generic_name || '',
      brand: product.brand || '',
      description: product.description || '',
      image_url: product.image_url || '',
      category_id: product.category_id || '',
      price_kobo: (product.price_kobo / 100).toString(),
      requires_prescription: product.requires_prescription || false,
    });
    setImagePreview(product.image_url || null);
    setEditModalOpen(true);
  };

  const openDetailsModal = (product: any) => {
    setSelectedProduct(product);
    setDetailsModalOpen(true);
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: 24 }}>Loading products...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px', color: 'var(--text)' }}>
            Products Catalog
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Manage pharmacy products, pricing, and branch stock levels.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: 'none',
            background: 'var(--brand)',
            color: 'white',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          <Plus size={16} style={{ display: 'inline', marginRight: 6 }} /> Add Product
        </button>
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
        className="page-filters"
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
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            minWidth: 200,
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
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--surface-2)',
            color: 'var(--text)',
            fontSize: 14,
            outline: 'none',
            minWidth: 150,
          }}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <Package size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>No products found</div>
          <div style={{ fontSize: 14, marginTop: 4 }}>No products have been added to this store branch yet. Click "Add Product" above to add inventory.</div>
        </div>
      ) : (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Product Name</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Category</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Price</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700 }}>Stock Qty</th>
                  <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text)' }}>{p.name}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{getCategoryName(p.category_id)}</td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--text)' }}>{formatCurrency(p.price_kobo)}</td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: p.stock_quantity > 0 ? 'var(--accent)' : '#ef4444' }}>{p.stock_quantity ?? 0} units</td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button onClick={() => openDetailsModal(p)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>View</button>
                        <button onClick={() => openEditModal(p)} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      <FormModal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Add New Product" size="lg">
        <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Product Name *</label><input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Paracetamol 500mg" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Price (₦) *</label><input type="number" required value={formData.price_kobo} onChange={(e) => setFormData({ ...formData, price_kobo: e.target.value })} placeholder="1500" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Category *</label><select required value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}><option value="">Select Category</option>{categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}</select></div>
          </div>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Product details..." style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14, minHeight: 80 }} /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setCreateModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Create Product</button>
          </div>
        </form>
      </FormModal>

      {/* Edit Product Modal */}
      <FormModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Product" size="lg">
        <form onSubmit={handleUpdateProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Product Name *</label><input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Price (₦) *</label><input type="number" required value={formData.price_kobo} onChange={(e) => setFormData({ ...formData, price_kobo: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }} /></div>
            <div><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Category *</label><select required value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14 }}><option value="">Select Category</option>{categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}</select></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: 'var(--brand)', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Update Product</button>
          </div>
        </form>
      </FormModal>

      {/* Details Modal */}
      <DetailsModal isOpen={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} title="Product Details" size="md">
        {selectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Name</div><div style={{ fontSize: 16, fontWeight: 800 }}>{selectedProduct.name}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Price</div><div style={{ fontSize: 14, fontWeight: 700 }}>{formatCurrency(selectedProduct.price_kobo)}</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stock Quantity</div><div style={{ fontSize: 14, fontWeight: 700 }}>{selectedProduct.stock_quantity ?? 0} units</div></div>
          </div>
        )}
      </DetailsModal>
    </div>
  );
}
