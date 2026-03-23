import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IronMind",
  description: "Personal fitness tracker",
  manifest: "/manifest.json",
  themeColor: "#0f0f0f",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}