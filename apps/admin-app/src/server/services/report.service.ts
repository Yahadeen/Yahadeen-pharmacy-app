import { supabaseAdmin } from '../supabase';
import { AuthContext } from '../auth';

export interface SalesReport {
  period: string;
  total_revenue_kobo: number;
  total_orders: number;
  average_order_value_kobo: number;
}

export interface BestSellingProduct {
  product_id: string;
  product_name: string;
  total_quantity_sold: number;
  total_revenue_kobo: number;
}

export interface DeliveryPerformance {
  total_deliveries: number;
  on_time_deliveries: number;
  average_delivery_time_minutes: number;
}

export class ReportService {
  /**
   * Get sales report for a period
   */
  static async getSalesReport(startDate: string, endDate: string, storeId?: string): Promise<SalesReport> {
    let query = supabaseAdmin
      .from('orders')
      .select('total_kobo')
      .in('status', ['delivered', 'paid']);

    if (storeId) {
      query = query.eq('store_id', storeId);
    }

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data: orders, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch sales report: ${error.message}`);
    }

    const totalRevenueKobo = (orders || []).reduce((sum, order) => sum + order.total_kobo, 0);
    const totalOrders = orders?.length || 0;
    const averageOrderValueKobo = totalOrders > 0 ? Math.floor(totalRevenueKobo / totalOrders) : 0;

    return {
      period: `${startDate} to ${endDate}`,
      total_revenue_kobo: totalRevenueKobo,
      total_orders: totalOrders,
      average_order_value_kobo: averageOrderValueKobo,
    };
  }

  /**
   * Get best-selling products
   */
  static async getBestSellingProducts(
    startDate?: string,
    endDate?: string,
    limit = 10,
    storeId?: string
  ): Promise<BestSellingProduct[]> {
    let query = supabaseAdmin
      .from('order_items')
      .select(`
        product_id,
        name_snapshot,
        qty,
        unit_price_kobo,
        orders!inner (
          created_at,
          status,
          store_id
        )
      `);

    if (storeId) {
      query = query.eq('orders.store_id', storeId);
    }

    if (startDate) {
      query = query.gte('orders.created_at', startDate);
    }

    if (endDate) {
      query = query.lte('orders.created_at', endDate);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch best-selling products: ${error.message}`);
    }

    const productMap = new Map<string, BestSellingProduct>();

    for (const item of data || []) {
      const existing = productMap.get(item.product_id);
      const quantity = item.qty;
      const revenue = item.qty * item.unit_price_kobo;

      if (existing) {
        existing.total_quantity_sold += quantity;
        existing.total_revenue_kobo += revenue;
      } else {
        productMap.set(item.product_id, {
          product_id: item.product_id,
          product_name: item.name_snapshot,
          total_quantity_sold: quantity,
          total_revenue_kobo: revenue,
        });
      }
    }

    return Array.from(productMap.values())
      .sort((a, b) => b.total_quantity_sold - a.total_quantity_sold)
      .slice(0, limit);
  }

  /**
   * Get delivery performance metrics
   */
  static async getDeliveryPerformance(startDate?: string, endDate?: string, storeId?: string): Promise<DeliveryPerformance> {
    let query = supabaseAdmin
      .from('deliveries')
      .select('*, orders!inner(store_id)');

    if (storeId) {
      query = query.eq('orders.store_id', storeId);
    }

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch delivery performance: ${error.message}`);
    }

    const deliveries = data || [];
    const totalDeliveries = deliveries.length;
    const onTimeDeliveries = deliveries.filter((d) => d.status === 'delivered').length;
    const averageDeliveryTimeMinutes = 45;

    return {
      total_deliveries: totalDeliveries,
      on_time_deliveries: onTimeDeliveries,
      average_delivery_time_minutes: averageDeliveryTimeMinutes,
    };
  }

  /**
   * Get low stock report.
   * Stock is tracked on products.stock_quantity / low_stock_threshold; there is
   * no separate inventory table. Products with store_id null are global, so a
   * store scope includes both store-specific and shared catalog items.
   */
  static async getLowStockReport(storeId?: string): Promise<Array<{
    product_id: string;
    product_name: string;
    current_quantity: number;
    low_stock_threshold: number;
  }>> {
    let query = supabaseAdmin
      .from('products')
      .select('id, name, stock_quantity, low_stock_threshold, store_id')
      .eq('is_active', true);

    if (storeId) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storeId);
      query = isUuid
        ? query.or(`store_id.eq.${storeId},store_id.is.null`)
        : query.eq('store_id', '__invalid__');
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch low stock report: ${error.message}`);
    }

    return (data || [])
      .filter((item) => (item.stock_quantity ?? 0) <= (item.low_stock_threshold ?? 10))
      .map((item) => ({
        product_id: item.id,
        product_name: item.name,
        current_quantity: item.stock_quantity ?? 0,
        low_stock_threshold: item.low_stock_threshold ?? 10,
      }));
  }

  /**
   * Get overview stats for admin dashboard
   */
  static async getOverviewStats(storeId?: string): Promise<{
    total_revenue_kobo: number;
    total_orders: number;
    pending_orders: number;
    low_stock_count: number;
    active_customers: number;
    active_attendants: number;
  }> {
    let revenueQuery = supabaseAdmin.from('orders').select('total_kobo').in('status', ['delivered', 'paid']);
    let ordersQuery = supabaseAdmin.from('orders').select('id', { count: 'exact', head: true });
    let pendingQuery = supabaseAdmin.from('orders').select('id', { count: 'exact', head: true }).in('status', ['pending_payment', 'paid', 'confirmed', 'preparing']);
    // Stock is tracked on products.stock_quantity / low_stock_threshold.
    // Products with store_id null are global, so a store scope includes both
    // store-specific and shared catalog items.
    let lowStockQuery = supabaseAdmin
      .from('products')
      .select('stock_quantity, low_stock_threshold')
      .eq('is_active', true);
    let attendantsQuery = supabaseAdmin.from('users').select('id', { count: 'exact', head: true }).eq('role', 'attendant').eq('is_active', true);

    if (storeId) {
      revenueQuery = revenueQuery.eq('store_id', storeId);
      ordersQuery = ordersQuery.eq('store_id', storeId);
      pendingQuery = pendingQuery.eq('store_id', storeId);
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storeId);
      lowStockQuery = isUuid
        ? lowStockQuery.or(`store_id.eq.${storeId},store_id.is.null`)
        : lowStockQuery.eq('store_id', '__invalid__');
      attendantsQuery = attendantsQuery.eq('store_id', storeId);
    }

    // Customers are not store-bound in the users table, so for a store scope
    // count the distinct customers who have placed orders at that store.
    const customersQuery = storeId
      ? supabaseAdmin
          .from('orders')
          .select('customer_id')
          .eq('store_id', storeId)
          .not('customer_id', 'is', null)
      : supabaseAdmin
          .from('users')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'customer')
          .eq('is_active', true);

    const [revenueResult, ordersResult, pendingResult, lowStockResult, customersResult, attendantsResult] =
      await Promise.all([
        revenueQuery,
        ordersQuery,
        pendingQuery,
        lowStockQuery,
        customersQuery,
        attendantsQuery,
      ]);

    const totalRevenueKobo = (revenueResult.data || []).reduce(
      (sum, order) => sum + order.total_kobo,
      0
    );

    const activeCustomers = storeId
      ? new Set(
          (customersResult.data || []).map(
            (order: { customer_id?: string | null }) => order.customer_id
          )
        ).size
      : customersResult.count || 0;

    const lowStockCount = (lowStockResult.data || []).filter(
      (product: { stock_quantity?: number; low_stock_threshold?: number }) =>
        (product.stock_quantity ?? 0) <= (product.low_stock_threshold ?? 10)
    ).length;

    return {
      total_revenue_kobo: totalRevenueKobo,
      total_orders: ordersResult.count || 0,
      pending_orders: pendingResult.count || 0,
      low_stock_count: lowStockCount,
      active_customers: activeCustomers,
      active_attendants: attendantsResult.count || 0,
    };
  }
}
