'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { ThemeProvider } from './theme-provider';
import { ConfirmModal } from './confirm-modal';
import { clearAuthStorage, ensureFreshAccessToken, refreshAccessToken } from '@/lib/auth-token';
import { ShieldAlert, LogIn, ArrowLeft, Lock } from 'lucide-react';

export function DashboardChrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = () => {
    setLogoutOpen(false);
    clearAuthStorage();
    router.push('/login');
  };

  // Verify authentication token on dashboard entry
  useEffect(() => {
    let isMounted = true;
    const verifyAuth = async () => {
      const token = await ensureFreshAccessToken();
      if (!token) {
        if (isMounted) {
          setIsAuthenticated(false);
          setAuthChecked(true);
        }
        return;
      }

      try {
        let response = await fetch('/api/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          const refreshedToken = await refreshAccessToken();
          if (refreshedToken) {
            response = await fetch('/api/me', {
              headers: { Authorization: `Bearer ${refreshedToken}` },
            });
          }
        }

        if (response.ok) {
          if (isMounted) {
            setIsAuthenticated(true);
            setAuthChecked(true);
          }
        } else {
          if (isMounted) {
            setIsAuthenticated(false);
            setAuthChecked(true);
          }
        }
      } catch (err) {
        console.error('Auth verification error:', err);
        if (isMounted) {
          setIsAuthenticated(false);
          setAuthChecked(true);
        }
      }
    };

    verifyAuth();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  // Keep the access token fresh while the dashboard is open
  useEffect(() => {
    const id = setInterval(() => {
      void ensureFreshAccessToken();
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  const onToggleSidebar = () => {
    if (isMobile) setMobileOpen((v) => !v);
    else setCollapsed((v) => !v);
  };

  return (
    <ThemeProvider>
      {!authChecked ? (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            color: 'var(--text-muted)',
            background: 'var(--app-bg)',
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--brand)', animation: 'ping 1s infinite' }} />
          <div style={{ fontSize: 14, fontWeight: 600 }}>Verifying admin authorization...</div>
        </div>
      ) : !isAuthenticated ? (
        /* Full Responsive Unauthenticated / Session Expired Overlay */
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(5, 11, 24, 0.85)',
            backdropFilter: 'blur(12px)',
            padding: 20,
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 24,
              padding: '40px 32px',
              maxWidth: 480,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ef4444',
              }}
            >
              <Lock size={32} />
            </div>

            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 20,
                  background: 'rgba(239, 68, 68, 0.12)',
                  color: '#ef4444',
                  fontSize: 12,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  marginBottom: 10,
                }}
              >
                <ShieldAlert size={14} /> Authentication Required
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: 'var(--text)', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                Session Expired or Signed Out
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                Your security token is missing or has expired. Please sign in with your credentials to access the Yahadeen Admin Console.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 8 }}>
              <button
                onClick={() => router.push('/login')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '14px 24px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(0, 54, 182, 0.35)',
                }}
              >
                <LogIn size={18} /> Sign In to Admin Console
              </button>

              <button
                onClick={() => router.push('/')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 24px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--text-muted)',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <ArrowLeft size={16} /> Return to Public Site
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            gap: 16,
            padding: 16,
            background: 'var(--app-bg)',
          }}
          className="dashboard-shell"
        >
          <Sidebar
            isMobile={isMobile}
            mobileOpen={mobileOpen}
            collapsed={collapsed}
            onCloseMobile={() => setMobileOpen(false)}
            logoutOpen={logoutOpen}
            onLogoutOpen={setLogoutOpen}
            onLogout={handleLogout}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <Header isMobile={isMobile} onToggleSidebar={onToggleSidebar} logoutOpen={logoutOpen} onLogoutOpen={setLogoutOpen} onLogout={handleLogout} />
            <main
              style={{
                flex: 1,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 20,
                padding: 24,
                overflow: 'auto',
                minHeight: 0,
              }}
              className="dashboard-main"
            >
              {children}
            </main>
          </div>
        </div>
      )}

      <ConfirmModal
        open={logoutOpen}
        title="Sign out?"
        message="You will be returned to the login screen and will need to sign in again."
        confirmLabel="Sign out"
        cancelLabel="Cancel"
        destructive
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </ThemeProvider>
  );
}
