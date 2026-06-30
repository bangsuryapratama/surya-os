import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "Surya OS — Personal Operating System",
  description: "Sistem Operasi untuk Membangun Masa Depan.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen grid-bg">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
