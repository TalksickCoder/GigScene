import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { MotionProvider } from "@/components/providers/motion-provider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "GigScene — Go out. Know your cost.",
  description:
    "Smart door-to-door experience budget planner. Know what your concert, trip, or outing will cost before you leave home.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full dark`}
    >
      <body className="gig-ambient min-h-full flex flex-col bg-[#0B0B0D] text-[#F4F4EF] antialiased selection:bg-[#C6FF3D] selection:text-[#0B0B0D]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
