"use client";

import { useState } from "react";
import { AttackSandbox } from "@/components/AttackSandbox";
import { PolicyComposer } from "@/components/PolicyComposer";
import { ReceiptDrawer } from "@/components/ReceiptDrawer";
import { SignerBar } from "@/components/SignerBar";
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

export default function HomePage() {
  const [signer, setSigner] = useState<SignerSession | null>(null);
  const [policy, setPolicy] = useState<PolicyDraft>(INITIAL_POLICY);
  const [receipts, setReceipts] = useState<ReceiptEntry[]>([]);

  function appendReceipt(entry: ReceiptEntry) {
    setReceipts((prev) => [entry, ...prev]);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-8">
      <SignerBar
        signer={signer}
        onSignerChange={setSigner}
        onReceipt={appendReceipt}
      />

      <PolicyComposer policy={policy} onChange={setPolicy} />

      <AttackSandbox
        signer={signer}
        policy={policy}
        onReceipt={appendReceipt}
      />

      <ReceiptDrawer
        receipts={receipts}
        onClear={() => setReceipts([])}
      />
    </main>
  );
}
