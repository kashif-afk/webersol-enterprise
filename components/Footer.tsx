'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-obsidian border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-14 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
        
        {/* Brand Info */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="relative h-28 w-28 origin-left block">
            <Image
              src="/logo.png"
              alt="Webersol Logo"
              fill
              sizes="112px"
              priority
              className="object-contain object-left"
            />
          </Link>
          <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
            Enterprise Generative AI & Autonomous Software Architecture. Empowering global enterprises with sub-second performance, high-concurrency systems, and AI automation.
          </p>
          <div className="flex items-center gap-2 text-xs font-mono text-steelBright bg-slateGraphite/50 border border-slate-800 p-2.5 rounded-lg w-fit">
            <ShieldCheck className="w-4 h-4 text-steelBright" />
            <span>SOC2 Type II Compliant Architecture</span>
          </div>
        </div>

        {/* Capabilities */}
        <div className="space-y-3">
          <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-wider">Capabilities</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/marketing" className="hover:text-steelBright transition-colors">Marketing Services</Link></li>
            <li><Link href="/packages" className="hover:text-steelBright transition-colors">Packages &amp; Pricing</Link></li>
            <li><a href="/weberpilot/" className="hover:text-steelBright transition-colors">WeberPilot</a></li>
            <li><Link href="/services/ai-automation" className="hover:text-steelBright transition-colors">Generative AI Agents</Link></li>
            <li><Link href="/services/custom-engineering" className="hover:text-steelBright transition-colors">Cloud Architecture</Link></li>
            <li><Link href="/services/financial-erp" className="hover:text-steelBright transition-colors">Financial ERP Systems</Link></li>
            <li><Link href="/services/performance-growth" className="hover:text-steelBright transition-colors">Generative Engine SEO</Link></li>
          </ul>
        </div>

        {/* Platform */}
        <div className="space-y-3">
          <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-wider">Platform</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/#estimator" className="hover:text-steelBright transition-colors">ROI Estimator</Link></li>
            <li><Link href="/#case-studies" className="hover:text-steelBright transition-colors">Case Studies</Link></li>
            <li><Link href="/blog" className="hover:text-steelBright transition-colors">Blog</Link></li>
            <li><Link href="/#contact" className="hover:text-steelBright transition-colors">Strategy Call</Link></li>
          </ul>
        </div>

        {/* Company */}
        <div className="space-y-3">
          <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-wider">Company</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/about" className="hover:text-steelBright transition-colors">About Us</Link></li>
            <li><Link href="/careers" className="hover:text-steelBright transition-colors">Careers</Link></li>
          </ul>
        </div>

        {/* Contact & Social Links */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-steel shrink-0 mt-0.5" />
                <span>105 West 28th Street, New York, NY 10001</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-steel shrink-0 mt-0.5" />
                <span>Johar Town, Lahore, Pakistan</span>
              </li>
              <li>
                <a href="mailto:info@webersol.com" className="flex items-center gap-2 hover:text-steelBright transition-colors">
                  <Mail className="w-4 h-4 text-steelBright shrink-0" />
                  <span>info@webersol.com</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/18722843026"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-steelBright transition-colors"
                >
                  <Phone className="w-4 h-4 text-steel shrink-0" />
                  <span>+1 872 284 3026</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links Moved to Right Side */}
          <div className="flex items-center gap-3 pt-2">
            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/company/webersol/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-lg bg-slateGraphite/70 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-steelBright hover:border-steelBright/50 transition-all shadow-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/WeberItSolutions"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-lg bg-slateGraphite/70 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-steelBright hover:border-steelBright/50 transition-all shadow-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/webitsol/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-lg bg-slateGraphite/70 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-steelBright hover:border-steelBright/50 transition-all shadow-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          </div>
        </div>

      </div>

      <div className="border-t border-slate-800/80 py-6 px-6 sm:px-8 lg:px-14 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 font-mono">
        <p>© 2026 Webersol Enterprise IT Solutions. All rights reserved.</p>
        <p className="mt-2 md:mt-0">Core Web Vitals Engine | Next.js App Router</p>
      </div>
    </footer>
  );
};