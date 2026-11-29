import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabase';
import { getAuthContext, requireSuperAdmin } from '@/server/auth';
import { getEmailService } from '@/server/email/email.service';
import { adminInvitationTemplate } from '@/server/email/templates/admin-invitation';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(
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

    const { data: invite, error: inviteError } = await supabaseAdmin
      .from('admin_invites')
      .select('*')
      .eq('id', id)
      .single();

    if (inviteError || !invite) {
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 });
    }

    if (invite.status !== 'pending' || invite.is_used) {
      return NextResponse.json({ error: 'Only pending invites can be regenerated' }, { status: 400 });
    }

    // Generate a code that isn't already in use
    let code = generateInviteCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: existing } = await supabaseAdmin
        .from('admin_invites')
        .select('id')
        .eq('code', code)
        .maybeSingle();
      if (!existing) break;
      code = generateInviteCode();
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('admin_invites')
      .update({
        code,
        expires_at: expiresAt.toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Error regenerating invite code:', updateError);
      return NextResponse.json({ error: 'Failed to regenerate invite code' }, { status: 500 });
    }

    // Resend the invitation email with the new code (non-blocking)
    try {
      const { data: inviter } = await supabaseAdmin
        .from('users')
        .select('full_name')
        .eq('id', auth.userId)
        .single();

      const inviterName = inviter?.full_name || 'Yahadeen Admin';
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://yahadeen.ng';
      const signupUrl = `${appUrl}/signup?code=${code}`;
      const roleLabel = String(invite.role || 'admin').replace('_', ' ').toUpperCase();

      const subject = `You're invited to join Yahadeen Pharm Go as ${roleLabel.toLowerCase()}`;
      const html = adminInvitationTemplate({
        recipientName: invite.email.split('@')[0],
        inviterName,
        role: roleLabel,
        signupUrl,
        expiryDate: expiresAt.toLocaleDateString('en-NG', { month: 'long', day: 'numeric', year: 'numeric' }),
        subject,
      });

      await getEmailService().sendEmail({ to: invite.email, subject, html });
      console.log(`Regenerated invitation email sent successfully to ${invite.email}`);
    } catch (emailErr) {
      console.warn('Skipped regenerated invitation email dispatch:', emailErr);
    }

    return NextResponse.json({
      success: true,
      invite_code: code,
      expires_at: expiresAt.toISOString(),
      invite: updated,
    });
  } catch (error) {
    console.error('Error regenerating invite:', error);
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
