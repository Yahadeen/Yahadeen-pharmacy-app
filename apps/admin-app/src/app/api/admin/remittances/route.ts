import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';
import { supabaseAdmin } from '@/server/supabase';
import { StoreService } from '@/server/services/store.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    // Fetch all remittances with store details
    const { data: remittances, error } = await supabaseAdmin
      .from('remittances')
      .select(`
        *,
        stores (
          id,
          name,
          code,
          city,
          remittance_percentage
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch remittances: ${error.message}`);
    }

    return NextResponse.json(remittances || []);
  } catch (error: any) {
    console.error('Error fetching remittances:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    const body = await request.json();
    const { store_id, start_date, end_date } = body;

    if (!store_id) {
      return NextResponse.json({ error: 'Store ID is required' }, { status: 400 });
    }

    // Calculate remittance based on transactions
    const calc = await StoreService.calculateStoreRemittance(store_id, start_date, end_date);

    if (calc.transaction_count === 0) {
      return NextResponse.json({ error: 'No transactions found for this store in the selected period to remit' }, { status: 400 });
    }

    // Insert remittance record
    const { data: record, error } = await supabaseAdmin
      .from('remittances')
      .insert({
        store_id,
        amount_kobo: calc.remittance_amount_kobo,
        transaction_count: calc.transaction_count,
        percentage: calc.remittance_percentage,
        status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .select(`
        *,
        stores (
          id,
          name,
          code,
          city
        )
      `)
      .single();

    if (error) {
      throw new Error(`Failed to create remittance record: ${error.message}`);
    }

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    console.error('Error creating remittance:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
