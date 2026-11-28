'use client';

import React from 'react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function TermsPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      <main style={{ flex: 1, padding: '80px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: '48px 40px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: 'var(--text)', margin: '0 0 12px', letterSpacing: '-0.02em' }}>Terms of Service</h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 36 }}>Last updated: March 30, 2026</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.7 }}>
            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>1. Agreement to Terms</h2>
              <p>
                By accessing or using the Yahadeen Pharm Go platform, including our web admin dashboard and mobile applications, you agree to be bound by these Terms of Service and all applicable local pharmacy regulations.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>2. Pharmacy Account & Staff Responsibilities</h2>
              <p>
                Pharmacies and staff attendants are responsible for maintaining the confidentiality of their login credentials, ensuring accurate inventory stock levels, and verifying all prescriptions before order packing and dispatch.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>3. Prescription & Dispensing Guidelines</h2>
              <p>
                All prescription orders submitted through the platform must be reviewed and approved by a licensed pharmacist in accordance with national health and pharmaceutical council regulations.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>4. Payments & Refunds</h2>
              <p>
                Payments are securely processed via Paystack. Refunds for cancelled or unfulfilled orders are processed in accordance with our refund policy within 5-10 business days.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 10 }}>5. Limitation of Liability</h2>
              <p>
                Yahadeen Pharm Go provides software infrastructure connecting patients with licensed partner pharmacies. Partner pharmacies assume direct responsibility for the compounding, sale, and dispensing of medications.
              </p>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
