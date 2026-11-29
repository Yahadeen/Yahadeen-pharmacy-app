import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';
import { getEmailService } from '@/server/email/email.service';
import { adminInvitationTemplate } from '@/server/email/templates/admin-invitation';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const status = searchParams.get('status') || 'pending';

    let query = supabaseAdmin
      .from('admin_invites')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (role) {
      if (role === 'admin') {
        query = query.in('role', ['admin', 'super_admin']);
      } else {
        query = query.eq('role', role);
      }
    }

    const { data: invites, error } = await query;

    if (error) {
      console.error('Error fetching invites:', error);
      return NextResponse.json({ error: 'Failed to fetch invites' }, { status: 500 });
    }

    return NextResponse.json(invites || []);
  } catch (error: any) {
    console.error('Error fetching invites:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    requireSuperAdmin(auth);

    const { email, role, department, permissions, access, store_id } = await request.json();

    if (!email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['admin', 'attendant', 'super_admin'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    let assignedStoreId = store_id || null;
    if (auth.role === 'admin' && !assignedStoreId) {
      const { data: adminUser } = await supabaseAdmin
        .from('users')
        .select('store_id')
        .eq('id', auth.userId)
        .single();
      if (adminUser?.store_id) {
        assignedStoreId = adminUser.store_id;
      }
    }

    // Generate a random 6-character invite code
    const generateInviteCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    };

    const code = generateInviteCode();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

    // Check if invite already exists for this email
    const { data: existingInvite } = await supabaseAdmin
      .from('admin_invites')
      .select('id')
      .eq('email', email.toLowerCase())
      .eq('status', 'pending')
      .maybeSingle();

    if (existingInvite) {
      return NextResponse.json({ error: 'Pending invite already exists for this email' }, { status: 400 });
    }

    // Create invite
    const { data: invite, error: inviteError } = await supabaseAdmin
      .from('admin_invites')
      .insert({
        code,
        email: email.toLowerCase(),
        role,
        department: department || null,
        access: access || null,
        store_id: assignedStoreId,
        created_by: auth.userId,
        invited_by: auth.userId,
        expires_at: expiresAt.toISOString(),
        status: 'pending',
        is_used: false,
      })
      .select()
      .single();

    if (inviteError || !invite) {
      console.error('Invite creation error:', inviteError);
      return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 });
    }

    // Send invitation email (wrapped in try/catch so email failure never blocks invite creation)
    try {
      const { data: inviter } = await supabaseAdmin
        .from('users')
        .select('full_name')
        .eq('id', auth.userId)
        .single();

      const inviterName = inviter?.full_name || 'Yahadeen Admin';
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://yahadeen.ng';
      const signupUrl = `${appUrl}/signup?code=${code}`;

      const subject = `You're invited to join Yahadeen Pharm Go as ${role.replace('_', ' ')}`;
      const html = adminInvitationTemplate({
        recipientName: email.split('@')[0],
        inviterName,
        role: role.replace('_', ' ').toUpperCase(),
        signupUrl,
        expiryDate: expiresAt.toLocaleDateString('en-NG', { month: 'long', day: 'numeric', year: 'numeric' }),
        subject,
      });

      const emailService = getEmailService();
      await emailService.sendEmail({
        to: email,
        subject: `You're invited to join Yahadeen Pharm Go as ${role.replace('_', ' ')}`,
        html,
      });
      console.log(`Admin invitation email sent successfully to ${email}`);
    } catch (emailErr) {
      console.warn('Skipped admin invitation email dispatch due to unconfigured/missing service credentials:', emailErr);
    }

    return NextResponse.json({ 
      success: true,
      invite_code: code,
      expires_at: expiresAt.toISOString(),
    });
  } catch (error: any) {
    console.error('Error creating invite:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
