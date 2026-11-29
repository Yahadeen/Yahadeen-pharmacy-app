import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';

const VALID_ROLES = ['admin', 'attendant', 'super_admin'];

async function getPendingInvite(id: string) {
  const { data: invite, error } = await supabaseAdmin
    .from('admin_invites')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !invite) {
    return { invite: null, error: 'Invite not found' as const };
  }

  if (invite.status !== 'pending' || invite.is_used) {
    return { invite: null, error: 'Only pending invites can be modified' as const };
  }

  return { invite, error: null };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    requireSuperAdmin(auth);

    const { id } = await params;
    const { invite, error: inviteError } = await getPendingInvite(id);
    if (!invite) {
      return NextResponse.json({ error: inviteError }, { status: inviteError === 'Invite not found' ? 404 : 400 });
    }

    const body = await request.json();
    const { email, role, department, store_id, access } = body;

    const updates: Record<string, unknown> = {};

    if (email !== undefined) {
      if (typeof email !== 'string' || !email.includes('@')) {
        return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
      }
      const normalizedEmail = email.toLowerCase();
      if (normalizedEmail !== invite.email) {
        const { data: duplicate } = await supabaseAdmin
          .from('admin_invites')
          .select('id')
          .eq('email', normalizedEmail)
          .eq('status', 'pending')
          .neq('id', id)
          .maybeSingle();

        if (duplicate) {
          return NextResponse.json({ error: 'Pending invite already exists for this email' }, { status: 400 });
        }
      }
      updates.email = normalizedEmail;
    }

    if (role !== undefined) {
      if (!VALID_ROLES.includes(role)) {
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
      }
      updates.role = role;
    }

    if (department !== undefined) {
      updates.department = department || null;
    }

    if (store_id !== undefined) {
      updates.store_id = store_id || null;
    }

    if (access !== undefined) {
      updates.access = access || null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('admin_invites')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating invite:', updateError);
      return NextResponse.json({ error: 'Failed to update invite' }, { status: 500 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating invite:', error);
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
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

    const { id } = await params;
    const { invite, error: inviteError } = await getPendingInvite(id);
    if (!invite) {
      return NextResponse.json({ error: inviteError }, { status: inviteError === 'Invite not found' ? 404 : 400 });
    }

    const { error: deleteError } = await supabaseAdmin
      .from('admin_invites')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting invite:', deleteError);
      return NextResponse.json({ error: 'Failed to delete invite' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting invite:', error);
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
