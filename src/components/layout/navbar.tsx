import Link from "next/link";
import { Compass } from "lucide-react";

/** Top navigation bar for GigScene. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#26262C] bg-[#0B0B0D]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F4F4EF] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF3D] text-[#0B0B0D]">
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

        <nav className="flex items-center gap-2 sm:gap-5">
          <Link
            href="/#example-dashboard"
            className="hidden text-sm text-[#9A9AA3] transition-colors hover:text-[#F4F4EF] sm:inline"
          >
            Live Example
          </Link>
          <Link
            href="/trips"
            className="text-sm text-[#9A9AA3] transition-colors hover:text-[#F4F4EF]"
          >
            Saved Trips
          </Link>
          <Link
            href="/plan"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#C6FF3D] px-4 text-xs font-semibold text-[#0B0B0D] transition-all hover:brightness-95"
          >
            Start Planning
          </Link>
        </nav>
      </div>
    </header>
  );
}
