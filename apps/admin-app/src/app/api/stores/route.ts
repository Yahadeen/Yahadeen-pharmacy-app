import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';

export async function GET() {
  try {
    const { data: stores, error } = await supabaseAdmin
      .from('stores')
      .select('id, name, code, address, city, state, phone, email, is_active')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(stores || []);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
