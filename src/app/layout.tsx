import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PolicyMesh Studio — Soroban Smart Account Policy-as-Code",
  description:
    "Compose DuressPolicy and AgentSpendCap guardrails, simulate Soroban HostError rejections, and dispatch MPP 402 Watchtower alerts on Stellar Testnet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
