import { Link, useLocation } from '@tanstack/react-router'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const navLinks = [
  { label: 'Venues', href: '#venues' },
  { label: 'Cara Kerja', href: '#how-it-works' },
  { label: 'Kontak', href: '#contact' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  // Hide header when user is logged in AND not on landing page
  if (isAuthenticated && location.pathname !== '/') {
    return null
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-full border border-slate-900/10 bg-[#137fec]/10 p-2 text-[#137fec]">
              <div className="h-2 w-2 rounded-full bg-[#137fec]" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Sport Venues</p>
              <h1 className="text-lg font-bold text-[#0d141b]">Sewa Venue</h1>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#0d141b] md:flex">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} className="hover:text-primary transition-colors">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#availability"
              className="hidden rounded-lg bg-[#137fec] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#137fec]/90 md:inline-flex"
            >
              Periksa Ketersediaan
            </a>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:border-slate-300 md:hidden"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white/95 p-4">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#availability"
              className="rounded-lg bg-[#137fec] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#137fec]/90"
            >
              Periksa Ketersediaan
            </a>
          </div>
        </div>
      )}
    </>
  )
}
