<p align="center">
  <img src="./public/logo.png" alt="PolicyMesh Logo" width="96" />
</p>

# PolicyMesh Studio

[![Web CI](https://github.com/PolicyMesh-Stellar/policymesh-studio/actions/workflows/web-ci.yml/badge.svg)](https://github.com/PolicyMesh-Stellar/policymesh-studio/actions/workflows/web-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Interactive Next.js App Router dashboard for composing **PolicyMesh** Soroban Smart Account policies, running live Stellar Testnet `HostError` attack simulations, and inspecting **MPP 402 Watchtower** receipts.

## Features

- **`SignerBar`** (`src/components/SignerBar.tsx`): Supports both **WebAuthn P-256 Passkey** registration/unlock and a one-click **Ed25519 Testnet Sandbox** mode (with Friendbot funding) for desktop evaluators without biometric hardware.
- **`PolicyComposer`** (`src/components/PolicyComposer.tsx`): Interactive configuration of `DuressPolicy` (guardian address, recovery delay ledgers, armed state) and `AgentSpendCap` (max XLM per rolling ledger window with exact stroop readout).
- **`AttackSandbox`** (`src/components/AttackSandbox.tsx`): One-click simulations (**Simulate Coercion Transfer**, **Simulate AI Agent Overspend**, **Trigger MPP 402 Watchtower**) querying live `https://soroban-testnet.stellar.org` RPC and reporting `ALLOWED` vs `REJECTED (HostError)`.
- **`ReceiptDrawer`** (`src/components/ReceiptDrawer.tsx`): Collapsible receipt log with clickable `https://stellar.expert/explorer/testnet/tx/...` links.

## Quickstart

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npx tsc --noEmit
npm run build
```

## Ecosystem Repositories
- **Contracts:** [`PolicyMesh-Stellar/policymesh-contracts`](https://github.com/PolicyMesh-Stellar/policymesh-contracts)
- **TypeScript SDK & MPP 402 Watchtower:** [`PolicyMesh-Stellar/policymesh-sdk`](https://github.com/PolicyMesh-Stellar/policymesh-sdk)
- **Web Studio & Attack Sandbox:** [`PolicyMesh-Stellar/policymesh-studio`](https://github.com/PolicyMesh-Stellar/policymesh-studio)

## Security
This application is **unaudited** and configured strictly for **Stellar Testnet**. Never paste Mainnet secret keys into browser environments. See [SECURITY.md](SECURITY.md).
