import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';
import { getAuthContext, requireAdmin } from '@/server/auth';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireAdmin(auth);

    const { searchParams } = new URL(request.url);
    const storeIdParam = searchParams.get('store_id');
    const storeIdFilter = verifiedAuth.role === 'super_admin' ? (storeIdParam && storeIdParam !== 'all' ? storeIdParam : undefined) : verifiedAuth.storeId;

    let query = supabaseAdmin
      .from('delivery_fees')
      .select('*')
      .order('created_at', { ascending: false });

    if (verifiedAuth.role === 'super_admin') {
      if (storeIdFilter) {
        query = query.eq('store_id', storeIdFilter);
      }
    } else {
      if (verifiedAuth.storeId) {
        query = query.eq('store_id', verifiedAuth.storeId);
      }
    }

    const { data: deliveryFees, error } = await query;

    if (error) {
      console.error('Error fetching delivery fees:', error);
      return NextResponse.json({ error: 'Failed to fetch delivery fees' }, { status: 500 });
    }

    // Fetch stores separately to avoid schema cache embedding issues
    const storeIds = (deliveryFees || []).map((f: any) => f.store_id).filter(Boolean);
    const storeMap = new Map<string, any>();
    if (storeIds.length > 0) {
      const { data: storesData } = await supabaseAdmin
        .from('stores')
        .select('id, name, code')
        .in('id', storeIds);
      for (const s of storesData || []) {
        storeMap.set(s.id, s);
      }
    }

    const mappedFees = (deliveryFees || []).map((fee: any) => ({
      ...fee,
      stores: fee.store_id ? storeMap.get(fee.store_id) || null : null,
    }));

    return NextResponse.json(mappedFees);
  } catch (error: any) {
    console.error('Error in GET /api/admin/delivery-fees:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireAdmin(auth);

    const body = await request.json();
    const { name, description, base_fee_naira, fee_per_km_naira, free_delivery_threshold_naira, city, state, is_active, store_id } = body;

    if (!name || base_fee_naira === undefined || fee_per_km_naira === undefined || free_delivery_threshold_naira === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const assignedStoreId = verifiedAuth.role === 'super_admin' ? (store_id || null) : verifiedAuth.storeId;

    const { data: deliveryFee, error } = await supabaseAdmin
      .from('delivery_fees')
      .insert({
        name,
        description,
        base_fee_naira,
        fee_per_km_naira,
        free_delivery_threshold_naira,
        city: city || null,
        state: state || null,
        is_active: is_active !== undefined ? is_active : true,
        store_id: assignedStoreId,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating delivery fee:', error);
      return NextResponse.json({ error: 'Failed to create delivery fee' }, { status: 500 });
    }

    return NextResponse.json(deliveryFee, { status: 201 });
  } catch (error: any) {
    console.error('Error in POST /api/admin/delivery-fees:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
