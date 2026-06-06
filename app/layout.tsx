import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GCP Cloud Budget Guard",
  description: "Serverless GCP cost monitoring — auto-alerts at 80% & 90%, auto-disable billing at 100%",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
