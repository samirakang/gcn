"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";

const navLinks = [
  { label: "🇦🇪 UAE", href: "/country/uae" },
  { label: "🇸🇦 Saudi Arabia", href: "/country/saudi-arabia" },
  { label: "🇶🇦 Qatar", href: "/country/qatar" },
  { label: "🇰🇼 Kuwait", href: "/country/kuwait" },
  { label: "🇴🇲 Oman", href: "/country/oman" },
  { label: "🇧🇭 Bahrain", href: "/country/bahrain" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <>
      <nav className="sticky top-0 z-50 h-16 bg-background/95 backdrop-blur-sm border-b border-border flex items-center px-4 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <span className="font-heading text-[22px] font-bold text-primary">GCN</span>
          <span className="w-px h-6 bg-primary/40" />
          <span className="text-[13px] font-body text-muted-foreground hidden sm:inline">Gulf Contract News</span>
        </Link>
        <div className="hidden lg:flex items-center gap-6 mx-auto">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className="gcn-nav-link pb-1">
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3 ml-auto lg:ml-0">
          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors duration-200">
            <Search size={18} strokeWidth={1.5} />
          </button>
          <span className="w-px h-5 bg-border hidden sm:block" />
          <Link href="/alerts" className="gcn-gold-button hidden sm:inline-flex text-[12px] px-3 py-1.5">
            Subscribe to Alerts
          </Link>
          <button className="lg:hidden p-2 text-muted-foreground" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
        </div>
      </nav>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] bg-background flex flex-col">
          <div className="flex items-center justify-between h-16 px-4 border-b border-border">
            <span className="font-heading text-[22px] font-bold text-primary">GCN</span>
            <button onClick={() => setMobileOpen(false)} className="p-2 text-muted-foreground">
              <X size={22} />
            </button>
          </div>
          <div className="flex flex-col gap-1 p-4">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="text-[16px] font-body text-muted-foreground hover:text-foreground py-3 border-b border-border transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
