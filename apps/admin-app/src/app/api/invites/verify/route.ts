import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Invite code is required' }, { status: 400 });
    }

    // Check if invite code exists and is valid
    const { data: invite, error } = await supabaseAdmin
      .from('admin_invites')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !invite) {
      return NextResponse.json({ error: 'Invalid or expired invite code' }, { status: 400 });
    }

    let store = null;
    if (invite.store_id) {
      const { data: storeData, error: storeError } = await supabaseAdmin
        .from('stores')
        .select('id, name, code, address, city, state, phone, email')
        .eq('id', invite.store_id)
        .maybeSingle();

      if (storeError) {
        console.error('Error fetching invite store:', storeError);
      } else {
        store = storeData;
      }
    }

    return NextResponse.json({
      valid: true,
      email: invite.email,
      role: invite.role,
      department: invite.department || null,
      store_id: invite.store_id || null,
      store,
      access: invite.access || null,
    });
  } catch (error) {
    console.error('Error verifying invite:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
