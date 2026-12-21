"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { useSession } from "@/lib/useSession";
import { supabaseConfigured } from "@/lib/supabase";

const LINKS = [
  { href: "/assessment/", label: "Assessment" },
  { href: "/careers/", label: "Careers" },
  { href: "/ai-era/", label: "AI Era" },
  { href: "/bachelors/", label: "Bachelor's" },
  { href: "/masters/", label: "Master's" },
  { href: "/where-to-study/", label: "Study Abroad" },
  { href: "/advisor/", label: "Guide" },
];

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { session, role } = useSession();
  const active = (href: string) => path?.startsWith(href) || (href === "/where-to-study/" && path?.startsWith("/study-abroad"));
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 border-b bg-paper/85 backdrop-blur-md transition-[box-shadow,border-color] duration-300 ${scrolled ? "border-line shadow-[0_8px_30px_-20px_rgba(0,0,0,0.6)]" : "border-transparent"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <nav className="container-page flex h-16 items-center justify-between" aria-label="Main">
        <Link href="/" className="no-underline" onClick={() => setOpen(false)}><Logo /></Link>
        <ul className="ml-6 hidden items-center gap-0.5 xl:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${active(l.href) ? "nav-active text-navy" : "text-navy-500 hover:text-navy"}`}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 xl:flex">
          <LanguageSwitcher />
          {role === "admin" && <Link href="/admin/" className="btn-ghost text-sm no-underline">Admin</Link>}
          <Link href="/dashboard/" className="btn-ghost text-sm no-underline">Dashboard</Link>
          {supabaseConfigured && !session && <Link href="/login/" className="btn-secondary py-2 text-sm no-underline">Sign in</Link>}
          <Link href="/assessment/" className="btn-primary whitespace-nowrap py-2 text-sm no-underline">Start assessment</Link>
        </div>
        <div className="flex items-center gap-1 xl:hidden"><LanguageSwitcher compact />
        <button className="btn-ghost" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className="sr-only">Menu</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
        </button></div>
      </nav>
      {open && (
        <div id="mobile-menu" className="fade-in border-t border-line bg-paper xl:hidden">
          <ul className="container-page flex flex-col py-3">
            {[...LINKS, { href: "/dashboard/", label: "Dashboard" }, ...(role === "admin" ? [{ href: "/admin/", label: "Admin" }] : []), ...(supabaseConfigured && !session ? [{ href: "/login/", label: "Sign in" }] : [])].map((l) => (
              <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-3 font-medium text-navy no-underline">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
