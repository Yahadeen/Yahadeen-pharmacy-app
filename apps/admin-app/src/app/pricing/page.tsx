'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight, Truck, ShieldCheck, Pill, Clock } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function ServicesPricingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      <main style={{ flex: 1, padding: '80px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8, display: 'block' }}>
              Delivery & Health Plans
            </span>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 48px)', fontWeight: 900, color: 'var(--text)', margin: '0 0 16px', letterSpacing: '-0.02em' }}>
              Transparent Delivery & Care Options
            </h1>
            <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 640, margin: '0 auto', lineHeight: 1.6 }}>
              Enjoy fast same-day delivery across Lagos, free delivery thresholds, and professional prescription fulfillment.
            </p>
          </div>

          {/* Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 32, alignItems: 'stretch', marginBottom: 80 }}>
            {/* Standard Delivery */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                  Standard Delivery
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text)', marginBottom: 12 }}>
                  ₦1,500 <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-muted)' }}>/ drop</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 28 }}>
                  Same-day doorstep delivery anywhere within Lagos metropolis.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                  <ServiceFeature text="Same-day delivery (orders before 6 PM)" />
                  <ServiceFeature text="Secure tamper-proof packaging" />
                  <ServiceFeature text="Real-time SMS & push status updates" />
                  <ServiceFeature text="Direct rider contact" />
                </div>
              </div>

              <Link
                href="/download"
                style={{ textAlign: 'center', padding: '14px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
              >
                Download Mobile App
              </Link>
            </div>

            {/* Free Delivery Threshold (Featured) */}
            <div style={{ background: 'var(--surface)', border: '2px solid var(--brand)', borderRadius: 24, padding: 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', boxShadow: '0 20px 40px rgba(0,54,182,0.12)' }}>
              <div style={{ position: 'absolute', top: -14, right: 28, background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)', color: '#FFFFFF', padding: '4px 14px', borderRadius: 20, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Most Popular
              </div>

              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                  Free Delivery
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text)', marginBottom: 12 }}>
                  ₦0 <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-muted)' }}>on orders over ₦50k</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 28 }}>
                  Enjoy free express shipping on all orders totaling ₦50,000 and above.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                  <ServiceFeature text="Zero delivery fee on orders over ₦50,000" />
                  <ServiceFeature text="Priority dispatch rider assignment" />
                  <ServiceFeature text="Digital prescription pharmacist review" />
                  <ServiceFeature text="SMS & push tracking notifications" />
                  <ServiceFeature text="Secure Paystack checkout" />
                </div>
              </div>

              <Link
                href="/download"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textAlign: 'center', padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)', color: '#FFFFFF', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
              >
                Download App & Shop
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Prescription Refill Service */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                  Prescription Refill
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text)', marginBottom: 12 }}>
                  Free <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-muted)' }}>consultation</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 28 }}>
                  Upload your doctor's prescription for expert verification and automated refills.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                  <ServiceFeature text="Licensed pharmacist prescription review" />
                  <ServiceFeature text="Automated monthly refill reminders" />
                  <ServiceFeature text="Genuine medication guarantee" />
                  <ServiceFeature text="Direct chat with our pharmacy team" />
                </div>
              </div>

              <Link
                href="/download"
                style={{ textAlign: 'center', padding: '14px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
              >
                Upload Prescription on App
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

function ServiceFeature({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--text)' }}>
      <div style={{ width: 20, height: 20, borderRadius: 10, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}>
        <Check size={12} />
      </div>
      <span>{text}</span>
    </div>
  );
}
