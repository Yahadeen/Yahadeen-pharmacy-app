import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';

interface AccessEntry {
  feature?: string;
  can_view?: boolean;
  can_create?: boolean;
  can_edit?: boolean;
  can_delete?: boolean;
  [key: string]: unknown;
}

interface AuthUser {
  id: string;
  email?: string | null;
}

interface AuthError {
  message?: string;
  name?: string;
  status?: number;
}

class RegistrationError extends Error {
  status: number;
  details?: string;

  constructor(message: string, status = 500, details?: string) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getAccessEntries(access: unknown): AccessEntry[] {
  if (!access) return [];
  if (Array.isArray(access)) {
    return access.filter((entry): entry is AccessEntry => Boolean(entry && typeof entry === 'object'));
  }
  if (typeof access === 'object') {
    return Object.entries(access as Record<string, unknown>).map(([feature, permissions]) => ({
      feature,
      ...(permissions && typeof permissions === 'object' ? permissions as Record<string, unknown> : {}),
    })) as AccessEntry[];
  }
  return [];
}

async function cleanupRegistration(userId: string | null) {
  if (!userId) return;

  await supabaseAdmin.from('admin_access').delete().eq('admin_id', userId);
  await supabaseAdmin.from('admin_profiles').delete().eq('user_id', userId);
  await supabaseAdmin.from('attendant_profiles').delete().eq('user_id', userId);
  await supabaseAdmin.from('customer_profiles').delete().eq('user_id', userId);
  await supabaseAdmin.from('users').delete().eq('id', userId);
  await supabaseAdmin.auth.admin.deleteUser(userId);
}

export async function POST(request: NextRequest) {
  try {
    const { invite_code, email, full_name, phone, password } = await request.json();

    if (typeof invite_code !== 'string' || typeof full_name !== 'string' || typeof password !== 'string' || !invite_code || !full_name.trim() || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const { data: invite, error: inviteError } = await supabaseAdmin
      .from('admin_invites')
      .select('*')
      .eq('code', invite_code.toUpperCase())
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (inviteError || !invite) {
      console.error('Invite verification error:', inviteError);
      return NextResponse.json({ error: 'Invalid or expired invite code' }, { status: 400 });
    }

    const isAdminInvite = invite.role === 'admin' || invite.role === 'super_admin';
    const requestedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const accountEmail = isAdminInvite ? invite.email.trim().toLowerCase() : requestedEmail;

    if (!accountEmail || !accountEmail.includes('@')) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 });
    }

    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', accountEmail)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const { data: claimedInvite, error: claimError } = await supabaseAdmin
      .from('admin_invites')
      .update({
        is_used: true,
        status: 'used',
        used_at: new Date().toISOString(),
      })
      .eq('id', invite.id)
      .eq('is_used', false)
      .select('id')
      .maybeSingle();

    if (claimError) {
      console.error('Invite claim error:', claimError);
      return NextResponse.json({ error: 'Failed to validate invite code' }, { status: 500 });
    }

    if (!claimedInvite) {
      return NextResponse.json({ error: 'Invite code has already been used' }, { status: 400 });
    }

    let authUserId: string | null = null;
    const fullName = full_name.trim();
    const phoneNumber = typeof phone === 'string' ? phone.trim() || null : null;

    try {
      let authData: { user: AuthUser | null } | null = null;
      let authError: AuthError | null = null;
      const retries = 3;

      for (let i = 0; i < retries; i++) {
        const result = await supabaseAdmin.auth.admin.createUser({
          email: accountEmail,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            phone: phoneNumber,
            role: invite.role,
            store_id: invite.store_id || null,
          },
        });

        authData = result.data;
        authError = result.error;

        if (authError && (authError.name === 'AuthRetryableFetchError' || authError.status === 500) && i < retries - 1) {
          console.log(`Retryable auth error, attempt ${i + 1}/${retries}, retrying...`);
          await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
          continue;
        }

        break;
      }

      if (authError || !authData?.user) {
        const status = authError?.status && authError.status < 500 ? authError.status : 500;
        throw new RegistrationError(authError?.message || 'Failed to create user account', status, authError?.message);
      }

      authUserId = authData.user.id;

      const { error: userError } = await supabaseAdmin
        .from('users')
        .upsert({
          id: authUserId,
          email: accountEmail,
          full_name: fullName,
          phone: phoneNumber,
          role: invite.role,
          store_id: invite.store_id || null,
          is_active: true,
          email_verified: true,
        }, { onConflict: 'id' });

      if (userError) {
        throw new RegistrationError('Failed to create user profile', 500, userError.message);
      }

      if (invite.role === 'attendant') {
        const { error: attendantError } = await supabaseAdmin
          .from('attendant_profiles')
          .upsert({
            user_id: authUserId,
            employee_id: `YD-${authUserId}`,
            schedule: {},
          }, { onConflict: 'user_id' });

        if (attendantError) {
          throw new RegistrationError('Failed to create attendant profile', 500, attendantError.message);
        }
      } else if (isAdminInvite) {
        const { error: adminError } = await supabaseAdmin
          .from('admin_profiles')
          .upsert({
            user_id: authUserId,
            store_id: invite.store_id || null,
            department: invite.department || 'General',
            permissions: invite.role === 'super_admin' ? { all: true } : (invite.access || {}),
          }, { onConflict: 'user_id' });

        if (adminError) {
          throw new RegistrationError('Failed to create admin profile', 500, adminError.message);
        }

        const accessEntries = getAccessEntries(invite.access)
          .filter((entry) => entry.feature)
          .map((entry) => ({
            admin_id: authUserId,
            feature: String(entry.feature),
            can_view: Boolean(entry.can_view),
            can_create: Boolean(entry.can_create),
            can_edit: Boolean(entry.can_edit),
            can_delete: Boolean(entry.can_delete),
          }));

        if (accessEntries.length > 0) {
          const { error: accessError } = await supabaseAdmin
            .from('admin_access')
            .insert(accessEntries);

          if (accessError) {
            throw new RegistrationError('Failed to create admin access rules', 500, accessError.message);
          }
        }
      } else if (invite.role === 'customer') {
        const { error: customerError } = await supabaseAdmin
          .from('customer_profiles')
          .upsert({ user_id: authUserId }, { onConflict: 'user_id' });

        if (customerError) {
          throw new RegistrationError('Failed to create customer profile', 500, customerError.message);
        }
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Error registering invited user:', error);

      try {
        await cleanupRegistration(authUserId);
      } catch (cleanupError) {
        console.error('Registration cleanup error:', cleanupError);
      }

      try {
        await supabaseAdmin
          .from('admin_invites')
          .update({ is_used: false, status: 'pending', used_at: null })
          .eq('id', invite.id)
          .eq('is_used', true);
      } catch (revertError) {
        console.error('Invite rollback error:', revertError);
      }

      if (error instanceof RegistrationError) {
        return NextResponse.json({ error: error.message, details: error.details }, { status: error.status });
      }

      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error registering user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
