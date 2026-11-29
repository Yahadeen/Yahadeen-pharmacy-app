import { supabaseAdmin, createSupabaseClient } from '../supabase';
import { AuthContext } from '../auth';

export interface Product {
  id: string;
  name: string;
  generic_name?: string;
  brand?: string;
  description?: string;
  image_url?: string;
  category_id: string;
  price_kobo: number;
  requires_prescription: boolean;
  is_active: boolean;
  store_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductWithStock extends Product {
  stock_quantity: number;
  low_stock_threshold: number;
}

export interface CreateProductInput {
  name: string;
  generic_name?: string;
  brand?: string;
  description?: string;
  image_url?: string;
  category_id: string;
  price_kobo: number;
  requires_prescription?: boolean;
  store_id?: string;
}

export interface UpdateProductInput {
  name?: string;
  generic_name?: string;
  brand?: string;
  description?: string;
  image_url?: string;
  category_id?: string;
  price_kobo?: number;
  requires_prescription?: boolean;
  is_active?: boolean;
  store_id?: string;
}

export class ProductService {
  /**
   * Get all products with store scoping
   */
  static async getProducts(filters?: {
    category_id?: string;
    search?: string;
    is_active?: boolean;
    in_stock_only?: boolean;
    limit?: number;
    offset?: number;
    sort?: string;
    store_id?: string;
  }): Promise<ProductWithStock[]> {
    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        categories:category_id (
          name
        )
      `);

    // Apply sorting
    if (filters?.sort === 'price_asc') {
      query = query.order('price_kobo', { ascending: true });
    } else if (filters?.sort === 'price_desc') {
      query = query.order('price_kobo', { ascending: false });
    } else if (filters?.sort === 'name') {
      query = query.order('name', { ascending: true });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    if (filters?.store_id) {
      // Strict mapping: a branch only sees products explicitly assigned to it.
      query = query.eq('store_id', filters.store_id);
    }

    if (filters?.category_id) {
      query = query.eq('category_id', filters.category_id);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,generic_name.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`);
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1);
    }

    const { data: products, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    // Fetch inventory records separately
    const productIds = (products || []).map((p: any) => p.id);
    let inventoryMap = new Map<string, { quantity: number; threshold: number }>();

    if (productIds.length > 0) {
      let invQuery = supabaseAdmin
        .from('inventory')
        .select('*')
        .in('product_id', productIds);

      if (filters?.store_id) {
        invQuery = invQuery.eq('store_id', filters.store_id);
      }

      const { data: inventoryData } = await invQuery;
      for (const inv of inventoryData || []) {
        const existing = inventoryMap.get(inv.product_id);
        if (existing && !filters?.store_id) {
          existing.quantity += inv.quantity || 0;
        } else {
          inventoryMap.set(inv.product_id, {
            quantity: inv.quantity || 0,
            threshold: inv.low_stock_threshold || 10,
          });
        }
      }
    }

    const mappedProducts = (products || []).map((item: any) => {
      const inv = inventoryMap.get(item.id);
      const stock = inv ? inv.quantity : (item.stock_quantity || 0);
      const threshold = inv ? inv.threshold : (item.low_stock_threshold || 10);

      return {
        ...item,
        quantity: stock,
        stock_quantity: stock,
        low_stock_threshold: threshold,
        category_name: item.categories?.name || null,
      };
    });

    if (filters?.in_stock_only) {
      return mappedProducts.filter((p) => p.stock_quantity > 0);
    }

    return mappedProducts;
  }

  /**
   * Get product by ID
   */
  static async getProductById(id: string, storeId?: string): Promise<ProductWithStock | null> {
    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        categories:category_id (
          name
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch product: ${error.message}`);
    }

    let invQuery = supabaseAdmin
      .from('inventory')
      .select('*')
      .eq('product_id', id);

    if (storeId) {
      invQuery = invQuery.eq('store_id', storeId);
    }

    const { data: inventoryData } = await invQuery;
    let stock = product.stock_quantity || 0;
    let threshold = product.low_stock_threshold || 10;

    if (inventoryData && inventoryData.length > 0) {
      if (storeId) {
        stock = inventoryData[0].quantity || 0;
        threshold = inventoryData[0].low_stock_threshold || 10;
      } else {
        stock = inventoryData.reduce((sum, inv) => sum + (inv.quantity || 0), 0);
        threshold = inventoryData[0].low_stock_threshold || 10;
      }
    }

    return {
      ...product,
      quantity: stock,
      stock_quantity: stock,
      low_stock_threshold: threshold,
      category_name: product.categories?.name || null,
    };
  }

  /**
   * Create a new product with store scoping
   */
  static async createProduct(input: CreateProductInput, auth: AuthContext): Promise<Product> {
    const assignedStoreId = auth.role === 'super_admin' ? (input.store_id || null) : (auth.storeId || null);

    const { data, error } = await supabaseAdmin
      .from('products')
      .insert({
        ...input,
        requires_prescription: input.requires_prescription || false,
        is_active: true,
        store_id: assignedStoreId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create product: ${error.message}`);
    }

    return data;
  }

  /**
   * Update product
   */
  static async updateProduct(id: string, input: UpdateProductInput, auth: AuthContext): Promise<Product> {
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({
        ...input,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update product: ${error.message}`);
    }

    return data;
  }

  /**
   * Delete product
   */
  static async deleteProduct(id: string, auth: AuthContext): Promise<void> {
    const { error } = await supabaseAdmin
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete product: ${error.message}`);
    }
  }
}
