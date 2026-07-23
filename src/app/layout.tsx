import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AEON Lucky Spin | Roadshow Event",
  description:
    "Spin the wheel at the AEON Roadshow for a chance to win amazing free gifts and prizes!",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
