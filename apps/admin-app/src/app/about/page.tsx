'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Users, Target, Heart, ArrowRight, Award, Clock } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function AboutUsPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      <main style={{ flex: 1, padding: '80px 24px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          {/* Hero */}
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8, display: 'block' }}>
              About Us
            </span>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, color: 'var(--text)', margin: '0 0 20px', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              Dedicated to Your Health & Well-being
            </h1>
            <p style={{ fontSize: 18, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 700, margin: '0 auto' }}>
              Yahadeen Pharm Go is Nigeria's trusted digital community pharmacy, bringing expert pharmaceutical care and rapid same-day doorstep deliveries straight to your home.
            </p>
          </div>

          {/* Story Card */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: '40px', marginBottom: 48, boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 20 }}>Our Story & Commitment</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 16 }}>
              Established in Lagos, Yahadeen Pharmacy was founded on a simple yet powerful premise: getting quality medications should never be stressful or time-consuming. We combine professional in-store pharmaceutical counseling with advanced digital ordering via our mobile app.
            </p>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>
              Every prescription uploaded on our platform is meticulously reviewed by licensed pharmacists. We partner with accredited global manufacturers and trusted national distributors to guarantee 100% genuine medications for you and your family.
            </p>
          </div>

          {/* Core Values Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, marginBottom: 64 }}>
            <ValueCard
              icon={<ShieldCheck size={24} />}
              title="100% Genuine Drugs"
              description="Sourced directly from certified manufacturers with rigorous quality assurance."
            />
            <ValueCard
              icon={<Clock size={24} />}
              title="Same-Day Delivery"
              description="Rapid dispatch across Lagos so you never miss a dose when it matters most."
            />
            <ValueCard
              icon={<Heart size={24} />}
              title="Patient-First Care"
              description="Professional guidance and consultation from our licensed resident pharmacists."
            />
          </div>

          {/* CTA */}
          <div style={{ textAlign: 'center', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 24, padding: 48 }}>
            <h3 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>Experience Better Healthcare Today</h3>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 24 }}>Download the Yahadeen Customer App to order medications instantly.</p>
            <Link
              href="/download"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 12, background: 'var(--brand)', color: '#FFFFFF', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
            >
              Download Mobile App <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

function ValueCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--brand-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>
        {icon}
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', margin: 0 }}>{title}</h3>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
}
