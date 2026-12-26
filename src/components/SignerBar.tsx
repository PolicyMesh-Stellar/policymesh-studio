"use client";

import { useState } from "react";
import {
  fundWithFriendbot,
  generateSandboxKeypair,
  type ReceiptEntry,
  type SignerSession,
} from "@/lib/stellar";

interface SignerBarProps {
  signer: SignerSession | null;
  onSignerChange: (signer: SignerSession | null) => void;
  onReceipt: (receipt: ReceiptEntry) => void;
}

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function SignerBar({
  signer,
  onSignerChange,
  onReceipt,
}: SignerBarProps) {
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  async function handleWebAuthnRegister() {
    if (
      typeof window === "undefined" ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      setStatusMessage(
        "WebAuthn hardware is unavailable in this browser. Use Ed25519 Testnet Sandbox.",
      );
      return;
    }

    setBusy(true);
    setStatusMessage("");
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "PolicyMesh Studio" },
          user: {
            id: userId,
            name: "policymesh-user@testnet.stellar.org",
            displayName: "PolicyMesh Smart Account Owner",
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: {
            userVerification: "preferred",
            residentKey: "preferred",
          },
          timeout: 60_000,
        },
      })) as PublicKeyCredential | null;

      if (!credential) {
        setStatusMessage("Passkey registration was cancelled.");
        return;
      }

      const sandboxKp = generateSandboxKeypair();
      const credId = toBase64Url(credential.rawId);
      onSignerChange({
        mode: "webauthn",
        address: sandboxKp.publicKey,
        label: `Passkey (${credId.slice(0, 10)}...)`,
        credentialId: credId,
      });
      setStatusMessage("WebAuthn P-256 Passkey registered and bound to Smart Account session.");
    } catch (err) {
      setStatusMessage(
        `Passkey unavailable (${err instanceof Error ? err.message : "cancelled"}). Try Ed25519 Sandbox mode.`,
      );
    } finally {
      setBusy(false);
    }
  }

  function handleSandboxConnect() {
    const kp = generateSandboxKeypair();
    onSignerChange({
      mode: "ed25519-sandbox",
      address: kp.publicKey,
      label: "Ed25519 Testnet Sandbox",
      funded: false,
    });
    setStatusMessage("Ephemeral Ed25519 Testnet sandbox keypair generated in memory.");
  }

  async function handleFriendbotFund() {
    if (!signer) return;
    setBusy(true);
    setStatusMessage("Requesting Testnet XLM from Friendbot...");
    const result = await fundWithFriendbot(signer.address);
    if (result.ok) {
      onSignerChange({ ...signer, funded: true });
      setStatusMessage("Account funded on Stellar Testnet via Friendbot.");
      onReceipt({
        id: crypto.randomUUID(),
        kind: "policy-simulation",
        title: "Friendbot Testnet Funding",
        outcome: "SETTLED",
        detail: `Funded ${signer.address} with 10,000 Testnet XLM.`,
        txHash: result.txHash,
        timestamp: new Date().toISOString(),
      });
    } else {
      setStatusMessage(`Friendbot error: ${result.error ?? "unknown error"}`);
    }
    setBusy(false);
  }

  return (
    <header className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.svg"
            alt="PolicyMesh Logo"
            className="h-10 w-10 rounded-xl border border-slate-700/80 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <h1 className="text-lg font-semibold tracking-tight text-white">
                PolicyMesh Studio
              </h1>
              <span className="rounded-full border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                Stellar Testnet
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              OpenZeppelin Soroban Smart Account Policy-as-Code &amp; MPP 402 Watchtower
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {signer ? (
            <>
              <div className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs">
                <div className="font-medium text-emerald-300">{signer.label}</div>
                <div className="font-mono text-slate-300">
                  {signer.address.slice(0, 8)}...{signer.address.slice(-8)}
                </div>
              </div>
              {!signer.funded && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleFriendbotFund}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                >
                  Fund Testnet XLM
                </button>
              )}
              <button
                type="button"
                onClick={() => onSignerChange(null)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
              >
                Disconnect
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleWebAuthnRegister}
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                Register WebAuthn Passkey
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSandboxConnect}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
              >
                Ed25519 Testnet Sandbox
              </button>
            </>
          )}
        </div>
      </div>

      {statusMessage && (
        <p className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-300">
          {statusMessage}
        </p>
      )}
    </header>
  );
}
