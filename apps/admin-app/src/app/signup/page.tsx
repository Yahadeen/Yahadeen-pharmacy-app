'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';

interface StoreDetails {
  id: string;
  name: string;
  code?: string | null;
  city?: string | null;
}

interface InviteDetails {
  valid?: boolean;
  email?: string;
  role?: string;
  department?: string | null;
  store_id?: string | null;
  store?: StoreDetails | null;
  access?: unknown;
}

interface AccessEntry {
  feature?: string;
  can_view?: boolean;
  can_create?: boolean;
  can_edit?: boolean;
  can_delete?: boolean;
  [key: string]: unknown;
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

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoVerifiedCode = useRef<string | null>(null);
  const [inviteCode, setInviteCode] = useState(() => searchParams.get('code')?.toUpperCase() || '');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'verify' | 'register'>('verify');
  const [inviteData, setInviteData] = useState<InviteDetails | null>(null);

  const verifyInviteCode = useCallback(async (code: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/invites/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid invite code');
      }

      setInviteData(data);
      setEmail(data.email || '');
      setStep('register');
    } catch (error) {
      setError(getErrorMessage(error, 'Failed to verify invite code'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const code = searchParams.get('code')?.toUpperCase();
    if (!code || autoVerifiedCode.current === code) return;
    autoVerifiedCode.current = code;
    void verifyInviteCode(code);
  }, [searchParams, verifyInviteCode]);

  const handleVerifyInvite = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyInviteCode(inviteCode);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/invites/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invite_code: inviteCode,
          email,
          full_name: fullName,
          phone,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      router.push('/login?registered=true');
    } catch (error) {
      setError(getErrorMessage(error, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  const isAdminInvite = inviteData?.role === 'admin' || inviteData?.role === 'super_admin';
  const storeLabel = inviteData?.store
    ? `${inviteData.store.name}${inviteData.store.code ? ` (${inviteData.store.code})` : ''}${inviteData.store.city ? ` - ${inviteData.store.city}` : ''}`
    : inviteData?.store_id
      ? 'Assigned store'
      : inviteData?.role === 'super_admin'
        ? 'All branches'
        : 'Unassigned';
  const accessEntries = getAccessEntries(inviteData?.access);
  const readOnlyInputStyle = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    color: 'var(--text-muted)',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box' as const,
    cursor: 'default',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--app-bg)',
        padding: 20,
      }}
    >
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: 40,
          maxWidth: 450,
          width: '100%',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 80, height: 80, margin: '0 auto 16', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Image src="/logo.png" width={80} height={80} alt="Yahadeen Logo" loading="eager" />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px', color: 'var(--text)' }}>
            Yahadeen Pharm Go
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
            Admin Console - Sign Up
          </p>
        </div>

        {step === 'verify' ? (
          <>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 24 }}>
              Admin access is by invitation only. Please enter your invite code to continue.
            </p>
            <form onSubmit={handleVerifyInvite} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Invite Code
                </label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="XXXX-XXXX-XXXX"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                  }}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#ef4444',
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--brand)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  transition: 'opacity 160ms ease',
                }}
              >
                {loading ? 'Verifying...' : 'Verify Invite Code'}
              </button>
            </form>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 24 }}>
              Create your admin account
            </p>
            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-dim)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                  Invitation Details
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5 }}>Role</label>
                    <input readOnly value={inviteData?.role?.replace('_', ' ') || ''} style={readOnlyInputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5 }}>Assigned Store</label>
                    <input readOnly value={storeLabel} style={readOnlyInputStyle} />
                  </div>
                  {isAdminInvite && inviteData?.department && (
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5 }}>Department</label>
                      <input readOnly value={inviteData.department} style={readOnlyInputStyle} />
                    </div>
                  )}
                </div>
                {isAdminInvite && accessEntries.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>Assigned Access</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {accessEntries.map((entry, index) => {
                        const permissions = ['can_view', 'can_create', 'can_edit', 'can_delete'].filter((permission) => entry[permission]);
                        return (
                          <div key={entry.feature || index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
                            <span style={{ color: 'var(--text)', fontWeight: 600 }}>{entry.feature?.replace(/_/g, ' ') || 'Access'}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{permissions.map((permission) => permission.replace('can_', '')).join(', ') || 'No permissions'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yahadeen.com"
                  required
                  readOnly={isAdminInvite}
                  aria-readonly={isAdminInvite}
                  title={isAdminInvite ? 'Email is assigned by the invitation' : undefined}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: isAdminInvite ? 'var(--surface)' : 'var(--surface-2)',
                    color: isAdminInvite ? 'var(--text-muted)' : 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 XXX XXX XXXX"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={8}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={8}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#ef4444',
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--brand)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  transition: 'opacity 160ms ease',
                }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', margin: 0 }}>
            Already have an account?{' '}
            <button
              onClick={() => router.push('/login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--brand)',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
