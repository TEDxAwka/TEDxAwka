import "./globals.css";
import type { Metadata } from "next";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(env.AUTH_URL),
  title: { default: "TEDxAwka", template: "%s | TEDxAwka" },
  description: "Ideas worth spreading in Awka, Anambra State.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
