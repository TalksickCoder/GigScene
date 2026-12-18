"use client";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-[#0B0B0D] px-4 text-[#F4F4EF] antialiased">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-[20px] border border-[#26262C] bg-[#151519] p-8 text-center">
          <h1 className="text-2xl font-bold">GigScene hit an unexpected error</h1>
          <p className="text-sm text-[#9A9AA3]">
            Reload or try again — your locally saved trips remain intact.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-full bg-[#C6FF3D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
