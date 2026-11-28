'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package, ShieldCheck, Truck, FileText, Smartphone, Pill, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

export default function YahadeenStorefrontHome() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>
      <PublicHeader />

      {/* Hero Section */}
      <section style={{ padding: '96px 24px 80px', background: 'var(--surface)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, background: 'var(--brand-soft)', border: '1px solid var(--brand)', marginBottom: 24 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
              <span style={{ fontSize: 13, color: 'var(--brand)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Lagos's Premier Same-Day Pharmacy Delivery
              </span>
            </div>
            
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 900, margin: '0 0 20px', color: 'var(--text)', lineHeight: 1.15, letterSpacing: '-0.03em' }}>
              Your Trusted Neighborhood Pharmacy, <span style={{ color: 'var(--brand)' }}>Delivered Fast</span>
            </h1>
            
            <p style={{ fontSize: 18, color: 'var(--text-muted)', marginBottom: 36, lineHeight: 1.6, maxWidth: 540 }}>
              Order genuine prescription medications, vitamins, and healthcare essentials right from your phone. Licensed pharmacists review every prescription for your safety.
            </p>
            
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link 
                href="/download"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)', color: 'white', fontSize: 16, fontWeight: 700, textDecoration: 'none', boxShadow: '0 8px 24px rgba(0, 54, 182, 0.35)' }}
              >
                Download Customer App
                <ArrowRight size={18} />
              </Link>
              <Link 
                href="/contact"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', fontSize: 16, fontWeight: 700, textDecoration: 'none' }}
              >
                Visit Our Store
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 40, paddingTop: 32, borderTop: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>100%</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Genuine Drugs</div>
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>Same-Day</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Fast Delivery</div>
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>Licensed</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Expert Pharmacists</div>
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: -10, background: 'linear-gradient(135deg, #0036B6 0%, #10BF41 100%)', borderRadius: 24, opacity: 0.12, filter: 'blur(30px)' }} />
            <div style={{ position: 'relative', background: 'var(--surface-2)', borderRadius: 24, border: '1px solid var(--border)', padding: 32, display: 'flex', flexDirection: 'column', gap: 20, width: '100%', maxWidth: 420, boxShadow: '0 20px 40px rgba(0,0,0,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <Image src="/logo.png" width={36} height={36} alt="Yahadeen Logo" />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)', margin: 0 }}>Yahadeen Pharm Go</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>Official Customer Mobile App</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <Truck size={20} style={{ color: 'var(--brand)' }} />
                  <div style={{ flex: 1, fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Same-Day Doorstep Delivery</div>
                  <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <FileText size={20} style={{ color: 'var(--accent)' }} />
                  <div style={{ flex: 1, fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Digital Prescription Upload</div>
                  <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <Clock size={20} style={{ color: '#f59e0b' }} />
                  <div style={{ flex: 1, fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Real-Time Order Tracking</div>
                  <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
                </div>
              </div>

              <Link
                href="/download"
                style={{ textAlign: 'center', padding: '12px', borderRadius: 10, background: 'var(--brand)', color: '#FFFFFF', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}
              >
                Download App Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" style={{ padding: '96px 24px', background: 'var(--app-bg)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8, display: 'block' }}>
              What We Offer
            </span>
            <h2 style={{ fontSize: 36, fontWeight: 900, margin: '0 0 12px', color: 'var(--text)' }}>
              Complete Healthcare & Pharmacy Services
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-muted)', maxWidth: 640, margin: '0 auto' }}>
              Designed to make getting your medications safe, fast, and completely hassle-free.
            </p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
            <ServiceCard
              icon={<Pill size={24} />}
              title="Prescription Dispensing"
              description="Upload your doctor's prescription directly in our mobile app. Our licensed pharmacists verify and dispense exact medications promptly."
            />
            <ServiceCard
              icon={<Truck size={24} />}
              title="Same-Day Express Delivery"
              description="Order before 6 PM and have your medicines delivered securely to your home or office anywhere in Lagos."
            />
            <ServiceCard
              icon={<ShieldCheck size={24} />}
              title="Genuine Medications Guaranteed"
              description="We source all pharmaceutical products directly from certified manufacturers and accredited national distributors."
            />
          </div>
        </div>
      </section>

      {/* Mobile Apps Download Section */}
      <section id="download" style={{ padding: '96px 24px', background: 'var(--surface)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48, alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8, display: 'block' }}>
              Get the Mobile App
            </span>
            <h2 style={{ fontSize: 36, fontWeight: 900, margin: '0 0 16px', color: 'var(--text)', lineHeight: 1.2 }}>
              Order Medications On the Go
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 28 }}>
              Download the official Yahadeen Customer App for Android & iOS to order prescriptions, track your deliveries, and manage your health.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link
                href="/download"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, background: 'var(--brand)', color: '#FFFFFF', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
              >
                Download Customer App <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div style={{ background: 'var(--surface-2)', borderRadius: 24, border: '1px solid var(--border)', padding: 36, textAlign: 'center' }}>
            <MapPin size={40} style={{ color: 'var(--brand)', margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Visit Our Physical Store</h3>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Victoria Island, Lagos, Nigeria.<br />
              Open Monday – Saturday: 8:00 AM – 9:00 PM
            </p>
            <Link
              href="/contact"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}
            >
              Get Directions <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function ServiceCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 28, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
      <div style={{ width: 50, height: 50, borderRadius: 14, background: 'var(--brand-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>
        {icon}
      </div>
      <div>
        <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', marginBottom: 8, letterSpacing: '-0.01em' }}>{title}</h3>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>{description}</p>
      </div>
    </div>
  );
}
