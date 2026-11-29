import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';
import { supabaseAdmin } from '@/server/supabase';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    requireSuperAdmin(auth);

    const { is_active, full_name, phone, department, store_id } = await request.json();
    const { id: adminId } = await params;

    const userUpdates: Record<string, unknown> = {};
    if (typeof is_active === 'boolean') userUpdates.is_active = is_active;
    if (typeof full_name === 'string' && full_name.trim()) {
      userUpdates.full_name = full_name.trim();
    }
    if (phone !== undefined) userUpdates.phone = phone?.trim() || null;
    if (store_id !== undefined) userUpdates.store_id = store_id || null;

    if (Object.keys(userUpdates).length > 0) {
      const { error } = await supabaseAdmin
        .from('users')
        .update(userUpdates)
        .eq('id', adminId)
        .in('role', ['admin', 'super_admin']);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    // Keep admin_profiles in sync so department/branch scoping stays correct.
    if (department !== undefined || store_id !== undefined) {
      const profileUpdates: Record<string, unknown> = {};
      if (department !== undefined) profileUpdates.department = department || 'General';
      if (store_id !== undefined) profileUpdates.store_id = store_id || null;

      const { data: existingProfile } = await supabaseAdmin
        .from('admin_profiles')
        .select('user_id')
        .eq('user_id', adminId)
        .maybeSingle();

      if (existingProfile) {
        await supabaseAdmin
          .from('admin_profiles')
          .update(profileUpdates)
          .eq('user_id', adminId);
      } else {
        await supabaseAdmin
          .from('admin_profiles')
          .insert({ user_id: adminId, permissions: {}, ...profileUpdates });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error updating admin:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    requireSuperAdmin(auth);

    const { id: adminId } = await params;

    // Check if trying to delete super admin
    const { data: admin } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', adminId)
      .single();

    if (admin?.role === 'super_admin') {
      return NextResponse.json({ error: 'Cannot delete super admin' }, { status: 403 });
    }

    // Delete from auth.users (this cascades to custom tables)
    await supabaseAdmin.auth.admin.deleteUser(adminId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting admin:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
