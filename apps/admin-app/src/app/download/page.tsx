'uuse client';

import React from 'react';
import Link from 'next/link';
import { Smartphone, Download, ShieldCheck, CheckCircle2, Apple, Play } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function DownloadPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      <main style={{ flex: 1, padding: '96px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, background: 'var(--brand-soft)', color: 'var(--brand)', fontSize: 13, fontWeight: 700, marginBottom: 24 }}>
            <Smartphone size={16} /> Official Mobile App
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, color: 'var(--text)', margin: '0 0 16px', letterSpacing: '-0.02em' }}>
            Download Yahadeen Pharm Go
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.6 }}>
            Get our mobile app to order prescription medications, upload doctor notes, and track your same-day deliveries in real-time.
          </p>

          {/* Download Buttons Card */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 28, padding: 48, boxShadow: '0 20px 40px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', marginBottom: 48 }}>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              <a
                href="/api/download/app?platform=android"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '16px 32px', borderRadius: 14, background: '#0F172A', color: '#FFFFFF', fontSize: 16, fontWeight: 800, textDecoration: 'none', boxShadow: '0 8px 20px rgba(15,23,42,0.2)' }}
              >
                <Play size={20} fill="#FFFFFF" />
                Download Android APK
              </a>
              <a
                href="/api/download/app?platform=ios"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '16px 32px', borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 16, fontWeight: 800, textDecoration: 'none' }}
              >
                <Apple size={20} />
                App Store (iOS)
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> Version 1.0.0
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} style={{ color: 'var(--brand)' }} /> Verified Secure Build
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--surface-2)', borderRadius: 20, padding: 28, textAlign: 'left', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>How to install on Android:</h3>
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <li>Click the <strong>Download Android APK</strong> button above.</li>
              <li>Once downloaded, open the APK file from your notifications or downloads folder.</li>
              <li>If prompted, allow installation from unknown sources in your device settings.</li>
              <li>Launch Yahadeen Pharm Go and sign in or create your customer account!</li>
            </ol>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
