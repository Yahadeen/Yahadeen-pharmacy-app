'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ArrowRight, Download, Lock } from 'lucide-react';

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid var(--border)',
        background: 'var(--header-bg)',
        backdropFilter: 'blur(12px)',
        padding: '16px 24px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1280px',
          margin: '0 auto',
        }}
      >
        {/* Brand Logo & Name */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 12px rgba(0, 54, 182, 0.1)',
            }}
          >
            <Image src="/logo.png" width={28} height={28} alt="Yahadeen Pharm Go Logo" />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              Yahadeen
            </div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 }}>
              Pharm Go
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
          }}
          className="desktop-only"
        >
          <Link href="/" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            Home
          </Link>
          <Link href="/#services" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textDecoration: 'none' }}>
            Our Services
          </Link>
          <Link href="/download" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textDecoration: 'none' }}>
            Download App
          </Link>
          <Link href="/about" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textDecoration: 'none' }}>
            About Us
          </Link>
          <Link href="/contact" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textDecoration: 'none' }}>
            Contact & Location
          </Link>
        </nav>

        {/* Desktop Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} className="desktop-only">
          <Link
            href="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 18px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <Lock size={14} />
            Staff Sign In
          </Link>
          <Link
            href="/download"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #0036B6 0%, #0058EC 100%)',
              color: '#FFFFFF',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(0, 54, 182, 0.3)',
            }}
          >
            <Download size={16} />
            Get App
          </Link>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text)',
            cursor: 'pointer',
            padding: 8,
          }}
          className="mobile-only"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            padding: '20px 0',
            borderTop: '1px solid var(--border)',
            marginTop: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
          className="mobile-only"
        >
          <Link href="/" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            Home
          </Link>
          <Link href="/#services" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            Our Services
          </Link>
          <Link href="/download" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            Download App
          </Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            About Us
          </Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>
            Contact & Location
          </Link>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                textAlign: 'center',
                padding: '12px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--text)',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Staff Sign In
            </Link>
            <Link
              href="/download"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                textAlign: 'center',
                padding: '12px',
                borderRadius: 10,
                background: 'var(--brand)',
                color: '#FFFFFF',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Get Customer App
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
