'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package, ShieldCheck, Truck, FileText, Smartphone, Pill, CheckCircle2, Clock, MapPin, Building2, RefreshCw } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';

interface StoreItem {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  is_active: boolean;
}

export default function YahadeenStorefrontHome() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loadingStores, setLoadingStores] = useState(true);

  useEffect(() => {
    const fetchLiveStores = async () => {
      try {
        const res = await fetch('/api/stores');
        if (res.ok) {
          const data = await res.json();
          setStores(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to fetch live partnered stores:', err);
      } finally {
        setLoadingStores(false);
      }
    };
    fetchLiveStores();
  }, []);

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
                Nationwide Delivery & Branch Network
              </span>
            </div>
            
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 900, margin: '0 0 20px', color: 'var(--text)', lineHeight: 1.15, letterSpacing: '-0.03em' }}>
              Your Trusted Neighborhood Pharmacy, <span style={{ color: 'var(--brand)' }}>Delivered Fast</span>
            </h1>
            
            <p style={{ fontSize: 18, color: 'var(--text-muted)', marginBottom: 36, lineHeight: 1.6, maxWidth: 540 }}>
              Order genuine prescription medications, vitamins, and healthcare essentials right from your phone. Our proximity routing automatically connects you to the nearest Yahadeen store branch.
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
                Visit Flagship Store
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 40, paddingTop: 32, borderTop: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>100%</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Genuine Drugs</div>
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>Smart</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Proximity Routing</div>
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>24/7</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Dedicated Care</div>
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: -10, background: 'linear-gradient(135deg, #0036B6 0%, #10BF41 100%)', borderRadius: 24, opacity: 0.12, filter: 'blur(30px)' }} />
            <div style={{ position: 'relative', background: 'var(--surface-2)', borderRadius: 24, border: '1px solid var(--border)', padding: 32, display: 'flex', flexDirection: 'column', gap: 20, width: '100%', maxWidth: 440, boxShadow: '0 20px 40px rgba(0,0,0,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <Image src="/logo.png" width={36} height={36} alt="Yahadeen Logo" />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)', margin: 0 }}>Abuja Flagship Store</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 0' }}>Yahadeen Pharmacy & Stores</p>
                </div>
              </div>

              <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, background: 'var(--surface)', padding: 16, borderRadius: 12, border: '1px solid var(--border)' }}>
                <strong>Address:</strong> Suite 1&2, River Valley Plaza, Off Kubwa-Zuba Expressway, Saburi 1, Abuja Municipal, FCT Abuja.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <Truck size={18} style={{ color: 'var(--brand)' }} />
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Automatic Proximity Routing</div>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <FileText size={18} style={{ color: 'var(--accent)' }} />
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Digital Prescription Verification</div>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partnered Stores Section */}
      <section style={{ padding: '96px 24px', background: 'var(--app-bg)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8, display: 'block' }}>
              Branch Network
            </span>
            <h2 style={{ fontSize: 36, fontWeight: 900, margin: '0 0 12px', color: 'var(--text)' }}>
              Our Neighborhood Pharmacy Locations
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-muted)', maxWidth: 640, margin: '0 auto' }}>
              Visit our flagship branch in Abuja or connect with your nearest community pharmacy partner across Nigeria for instant prescription fulfillment.
            </p>
          </div>

          {loadingStores ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
              <RefreshCw className="animate-spin" style={{ width: 28, height: 28, color: 'var(--brand)' }} />
            </div>
          ) : stores.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)' }}>
              No stores configured in database yet. Add stores via the Super Admin dashboard.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
              {stores.map((store) => (
                <StoreLocationCard
                  key={store.id}
                  name={store.name}
                  address={store.address}
                  city={`${store.city}, ${store.state} (${store.code})`}
                  status={store.is_active ? 'Active & Fulfilling' : 'Inactive'}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services Section */}
      <section id="services" style={{ padding: '96px 24px', background: 'var(--surface)' }}>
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
              description="Order and have your medicines delivered securely to your home or office from the nearest store branch."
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
      <section id="download" style={{ padding: '96px 24px', background: 'var(--app-bg)' }}>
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

          <div style={{ background: 'var(--surface)', borderRadius: 24, border: '1px solid var(--border)', padding: 36, textAlign: 'center' }}>
            <Building2 size={40} style={{ color: 'var(--brand)', margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Abuja Flagship Store</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Suite 1&2, River Valley Plaza, Off Kubwa-Zuba Expressway, Saburi 1, Abuja Municipal, FCT Abuja.
            </p>
            <Link
              href="/contact"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}
            >
              Contact Store <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function StoreLocationCard({ name, address, city, status }: { name: string, address: string, city: string, status: string }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 28, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--brand)', background: 'var(--brand-soft)', padding: '3px 10px', borderRadius: 12 }}>
          {city}
        </span>
        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent)' }}>
          {status}
        </span>
      </div>
      <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text)', margin: 0 }}>{name}</h3>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{address}</p>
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
