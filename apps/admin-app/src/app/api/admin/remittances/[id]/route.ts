import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';
import { supabaseAdmin } from '@/server/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    const { id } = await params;

    const { data, error } = await supabaseAdmin
      .from('remittances')
      .select(`
        *,
        stores (
          id,
          name,
          code,
          address,
          city,
          state,
          phone,
          email,
          remittance_percentage
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Remittance record not found' }, { status: 404 });
      }
      throw new Error(`Failed to fetch remittance: ${error.message}`);
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching remittance:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    const { id } = await params;
    const body = await request.json();
    const { status, paystack_reference } = body;

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (status) {
      updateData.status = status;
      if (status === 'paid' || status === 'verified') {
        updateData.paid_at = new Date().toISOString();
      }
    }

    if (paystack_reference) {
      updateData.paystack_reference = paystack_reference;
    }

    const { data, error } = await supabaseAdmin
      .from('remittances')
      .update(updateData)
      .eq('id', id)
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
      throw new Error(`Failed to update remittance: ${error.message}`);
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating remittance:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
