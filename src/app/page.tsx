"use client";

import { useState } from "react";
import { AttackSandbox } from "@/components/AttackSandbox";
import { PolicyComposer } from "@/components/PolicyComposer";
import { ReceiptDrawer } from "@/components/ReceiptDrawer";
import { SignerBar } from "@/components/SignerBar";
import { SiteHeader } from "@/components/SiteHeader";
import { BrandMark, ExternalIcon } from "@/components/icons";
import type {
  PolicyDraft,
  ReceiptEntry,
  SignerSession,
} from "@/lib/stellar";

const INITIAL_POLICY: PolicyDraft = {
  duress: {
    guardianAddress:
      "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    recoveryDelayLedgers: 1728,
    locked: true,
  },
  spendCap: {
    maxXlmPerWindow: "20",
    windowLedgers: 120,
    spentXlmInWindow: "5",
  },
};

const FOOTER_LINKS = [
  { label: "Docs", href: "https://policymesh-stellar.github.io" },
  {
    label: "Contracts",
    href: "https://github.com/PolicyMesh-Stellar/policymesh-contracts",
  },
  {
    label: "SDK",
    href: "https://github.com/PolicyMesh-Stellar/policymesh-sdk",
  },
];

export default function HomePage() {
  const [signer, setSigner] = useState<SignerSession | null>(null);
  const [policy, setPolicy] = useState<PolicyDraft>(INITIAL_POLICY);
  const [receipts, setReceipts] = useState<ReceiptEntry[]>([]);

  function appendReceipt(entry: ReceiptEntry) {
    setReceipts((prev) => [entry, ...prev]);
  }

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-12 pt-10 sm:px-8 sm:pt-16">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12">
          <div>
            <div className="flex items-center gap-4">
              <BrandMark className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
              <p className="flex items-start gap-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:text-[11px] sm:tracking-[0.18em]">
                <span
                  className="mt-[6px] hidden h-px w-6 shrink-0 bg-ink/35 sm:mt-[7px] sm:block"
                  aria-hidden="true"
                />
                <span>
                  Soroban smart accounts
                  <span className="text-faint"> · </span>
                  Stellar Testnet
                </span>
              </p>
            </div>
            <h1 className="mt-6 font-display text-[clamp(2.75rem,7.5vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-ink sm:mt-7">
              Guardrails you can <em className="italic">prove.</em>
            </h1>
            <p className="mt-5 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-ink-2 sm:text-base">
              Compose duress and spend policies for smart accounts, then attack
              them against live Testnet RPC. Every enforcement leaves a
              receipt.
            </p>
          </div>

          <SignerBar
            signer={signer}
            onSignerChange={setSigner}
            onReceipt={appendReceipt}
          />
        </section>

        <div className="mt-8 grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="lg:col-span-7">
            <PolicyComposer policy={policy} onChange={setPolicy} />
          </div>
          <div className="flex flex-col gap-5 lg:col-span-5 lg:gap-6">
            <AttackSandbox
              signer={signer}
              policy={policy}
              onReceipt={appendReceipt}
            />
            <ReceiptDrawer
              receipts={receipts}
              onClear={() => setReceipts([])}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-6 w-6 shrink-0" />
            <p className="text-[12px] text-muted">
              PolicyMesh Studio · Unaudited · Stellar Testnet only
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-muted">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded transition-colors hover:text-ink"
              >
                {link.label}
                <ExternalIcon className="h-3 w-3" />
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
