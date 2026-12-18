"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("GigScene route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border border-white/[0.08] bg-[#151519]/80 p-8 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FF6B5E]/30 bg-[#FF6B5E]/15 text-[#FF6B5E]">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Something hit a snag
          </h1>
          <p className="text-sm leading-relaxed text-[#9A9AA3]">
            This screen ran into an unexpected hiccup (often a slow connection
            or temporary glitch). Your saved trips in browser storage are safe.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => retry()}>
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
            <Link href="/">
              <Button variant="secondary">
                <Home className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
