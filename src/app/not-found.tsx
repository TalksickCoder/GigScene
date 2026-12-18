import Link from "next/link";
import { Compass, Home, ListChecks } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border border-white/[0.08] bg-[#151519]/80 p-8 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C6FF3D]/30 bg-[#C6FF3D]/12 text-[#C6FF3D]">
            <Compass className="h-6 w-6" />
          </span>
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-[#C6FF3D]">
            404 · Page Not Found
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Looks like this stop isn&apos;t on the route
          </h1>
          <p className="text-sm leading-relaxed text-[#9A9AA3]">
            The page you&apos;re looking for doesn&apos;t exist or moved. Jump
            back home or open your saved trips.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/">
              <Button>
                <Home className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/trips">
              <Button variant="secondary">
                <ListChecks className="h-4 w-4" />
                Saved Trips
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
