"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Compass, User } from "lucide-react";

function NavLinks() {
  const pathname = usePathname();
  const isTrips = pathname?.startsWith("/trips");
  const isPlan = pathname === "/plan";
  const isWelcome = pathname === "/welcome";
  const isLogin = pathname === "/login";

  return (
    <nav className="flex items-center gap-2.5 sm:gap-5">
      <Link
        href="/welcome"
        className={`hidden text-sm transition-colors sm:inline ${
          isWelcome
            ? "font-medium text-[#C6FF3D]"
            : "text-[#9A9AA3] hover:text-[#F4F4EF]"
        }`}
      >
        Guide
      </Link>
      <Link
        href="/trips"
        className={`text-sm transition-colors ${
          isTrips
            ? "font-medium text-[#C6FF3D]"
            : "text-[#9A9AA3] hover:text-[#F4F4EF]"
        }`}
      >
        Saved Trips
      </Link>
      <Link
        href="/login"
        className={`inline-flex items-center gap-1 text-sm transition-colors ${
          isLogin
            ? "font-medium text-[#C6FF3D]"
            : "text-[#9A9AA3] hover:text-[#F4F4EF]"
        }`}
      >
        <User className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
      <Link
        href="/plan"
        className={`inline-flex h-9 items-center justify-center rounded-full px-4 text-xs font-semibold transition-all ${
          isPlan
            ? "border border-[#C6FF3D] bg-[#C6FF3D]/15 text-[#C6FF3D]"
            : "bg-[#C6FF3D] text-[#0B0B0D] hover:brightness-95"
        }`}
      >
        Start Planning
      </Link>
    </nav>
  );
}

function NavLinksFallback() {
  return (
    <nav className="flex items-center gap-2.5 sm:gap-5">
      <Link
        href="/welcome"
        className="hidden text-sm text-[#9A9AA3] transition-colors hover:text-[#F4F4EF] sm:inline"
      >
        Guide
      </Link>
      <Link
        href="/trips"
        className="text-sm text-[#9A9AA3] transition-colors hover:text-[#F4F4EF]"
      >
        Saved Trips
      </Link>
      <Link
        href="/login"
        className="inline-flex items-center gap-1 text-sm text-[#9A9AA3] transition-colors hover:text-[#F4F4EF]"
      >
        <User className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
      <Link
        href="/plan"
        className="inline-flex h-9 items-center justify-center rounded-full bg-[#C6FF3D] px-4 text-xs font-semibold text-[#0B0B0D] transition-all hover:brightness-95"
      >
        Start Planning
      </Link>
    </nav>
  );
}

/** Top navigation bar for GigScene with subtle glassmorphism and active route state. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0B0D]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F4F4EF] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_20px_rgba(198,255,61,0.2)]">
            <Compass className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight">
              GigScene
            </span>
            <span className="text-[11px] text-[#9A9AA3]">
              Go out. Know your cost.
            </span>
          </div>
        </Link>

        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
      </div>
    </header>
  );
}
