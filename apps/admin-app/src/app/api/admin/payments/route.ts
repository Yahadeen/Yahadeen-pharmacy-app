import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';
import { getAuthContext, requireAdmin } from '@/server/auth';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireAdmin(auth);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const storeIdParam = searchParams.get('store_id');
    const storeIdFilter = verifiedAuth.role === 'super_admin' ? (storeIdParam && storeIdParam !== 'all' ? storeIdParam : undefined) : verifiedAuth.storeId;

    let orderIds: string[] = [];
    if (storeIdFilter) {
      const { data: storeOrders } = await supabaseAdmin
        .from('orders')
        .select('id')
        .eq('store_id', storeIdFilter);
      orderIds = (storeOrders || []).map((o) => o.id);
      if (orderIds.length === 0) {
        return NextResponse.json([]);
      }
    }

    let query = supabaseAdmin
      .from('payments')
      .select('*, orders(store_id, code, stores(name, code))')
      .order('created_at', { ascending: false });

    if (storeIdFilter && orderIds.length > 0) {
      query = query.in('order_id', orderIds);
    }

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data: payments, error } = await query;

    if (error) {
      console.error('Error fetching payments:', error);
      return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
    }

    return NextResponse.json(payments || []);
  } catch (error: any) {
    console.error('Error in GET /api/admin/payments:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
