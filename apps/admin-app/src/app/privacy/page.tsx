'use client';

import React from 'react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function PrivacyPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      <main style={{ flex: 1, padding: '80px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: '48px 40px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: 'var(--text)', margin: '0 0 12px', letterSpacing: '-0.02em' }}>Privacy Policy</h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 36 }}>Last updated: March 30, 2026</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.7 }}>
            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>1. Introduction</h2>
              <p>
                Yahadeen Pharm Go ("we", "our", or "us") is committed to protecting your privacy and ensuring the security of your personal and health information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our web administration portal and mobile applications.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>2. Information We Collect</h2>
              <p>
                We collect information that you provide directly to us when registering accounts, placing orders, uploading digital prescriptions, or contacting support. This includes full names, email addresses, phone numbers, delivery addresses, and encrypted authentication tokens.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>3. How We Use Your Information</h2>
              <p>
                We use collected data to process pharmacy orders, verify prescriptions through licensed pharmacists, send real-time push and email status notifications, calculate distance-based delivery fees, and maintain regulatory compliance.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>4. Data Security & Encryption</h2>
              <p>
                All data transmitted between your device and our servers is secured via industry-standard TLS encryption. Database records are protected with strict Row Level Security (RLS) policies and secure access controls.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>5. Contact Us</h2>
              <p>
                If you have any questions or concerns regarding this Privacy Policy, please contact our data protection team at privacy@yahadeen.ng.
              </p>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
