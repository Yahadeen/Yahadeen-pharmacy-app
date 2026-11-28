'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)', padding: '64px 24px 32px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 40,
            marginBottom: 48,
          }}
        >
          {/* Brand Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid var(--border)',
                }}
              >
                <Image src="/logo.png" width={24} height={24} alt="Yahadeen Pharm Go Logo" />
              </div>
              <div>
                <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.02em', display: 'block', lineHeight: 1.1 }}>
                  Yahadeen Pharm Go
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>Same-Day Delivery Pharmacy</span>
              </div>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Your trusted neighborhood pharmacy. Order genuine prescription medications, over-the-counter drugs, and vitamins with rapid same-day delivery across Lagos.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>
              <ShieldCheck size={16} /> 100% Verified Genuine Medications
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <Link href="/" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/download" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Download Mobile App
                </Link>
              </li>
              <li>
                <Link href="/pricing" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Delivery & Pricing Plans
                </Link>
              </li>
              <li>
                <Link href="/about" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Contact & Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Staff Portal */}
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 }}>
              Staff & Administration
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <Link href="/login" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Staff Counter Sign In
                </Link>
              </li>
              <li>
                <Link href="/dashboard" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Admin Dashboard
                </Link>
              </li>
              <li>
                <Link href="/privacy" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 }}>
              Visit & Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14, color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Mail size={16} style={{ color: 'var(--brand)' }} />
                <span>support@yahadeen.ng</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Phone size={16} style={{ color: 'var(--brand)' }} />
                <span>+234 800 YAHADEEN</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={16} style={{ color: 'var(--brand)' }} />
                <span>Victoria Island, Lagos, Nigeria</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: 32,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            fontSize: 13,
            color: 'var(--text-dim)',
          }}
        >
          <div>© {currentYear} Yahadeen Pharmacy. All rights reserved.</div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Link href="/privacy" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>
              Privacy Policy
            </Link>
            <Link href="/terms" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>
              Terms of Service
            </Link>
            <Link href="/contact" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>
              Help & Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
