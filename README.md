<p align="center">
  <img src="./public/logo.png" alt="PolicyMesh Logo" width="96" />
</p>

# PolicyMesh Studio

[![Web CI](https://github.com/PolicyMesh-Stellar/policymesh-studio/actions/workflows/web-ci.yml/badge.svg)](https://github.com/PolicyMesh-Stellar/policymesh-studio/actions/workflows/web-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live App](https://img.shields.io/badge/Live%20App-policymesh--studio.vercel.app-0ea5e9)](https://policymesh-studio.vercel.app/)

**Live Studio:** **[https://policymesh-studio.vercel.app/](https://policymesh-studio.vercel.app/)**

Next.js App Router dashboard for composing **PolicyMesh** Soroban Smart Account policies, running live Stellar Testnet `HostError` attack simulations, and inspecting **MPP 402 Watchtower** receipts.

## Components

- **`SignerBar`** (`src/components/SignerBar.tsx`): WebAuthn P-256 Passkey registration/unlock + one-click **Ed25519 Testnet Sandbox** (with Friendbot funding) for desktop evaluators without biometric hardware.
- **`PolicyComposer`** (`src/components/PolicyComposer.tsx`): Interactive configuration for `DuressPolicy` (guardian address, recovery delay ledgers, armed state) and `AgentSpendCap` (max XLM per rolling ledger window with stroop readout).
- **`AttackSandbox`** (`src/components/AttackSandbox.tsx`): One-click simulations (**Simulate Coercion Transfer**, **Simulate AI Agent Overspend**, **Trigger MPP 402 Watchtower**) querying live `https://soroban-testnet.stellar.org` RPC.
- **`ReceiptDrawer`** (`src/components/ReceiptDrawer.tsx`): Collapsible receipt log with clickable `https://stellar.expert/explorer/testnet/tx/...` links.

## Live Stellar Testnet Contracts

| Contract | Testnet Contract ID |
| :--- | :--- |
| **`policy-registry`** | `CA46AUUJQV6XX3X5NPSGXB5W6ZXKAYCLGGQJWCQHXAIB6UMH4KKIRKRP` |
| **`duress-policy`** | `CDERPYJNBZIAGJ6SIKMGHNR74OBNKUN4CUQTSS5UJN74LSFRPJWY4DAW` |
| **`agent-spend-cap`** | `CAP54CZFFZRZU62JGECQQY5EKEYFQLZV23L4QZU2ESM432ZOTLQ5XHYA` |

Full documentation & hosting topology (Vercel + Render): **[policymesh-stellar.github.io](https://policymesh-stellar.github.io)**

## Quickstart

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification
```bash
npx tsc --noEmit
npm run build
```

## Ecosystem Repositories
- **Contracts:** [`PolicyMesh-Stellar/policymesh-contracts`](https://github.com/PolicyMesh-Stellar/policymesh-contracts)
- **TypeScript SDK & MPP 402 Watchtower:** [`PolicyMesh-Stellar/policymesh-sdk`](https://github.com/PolicyMesh-Stellar/policymesh-sdk)
- **Web Studio & Attack Sandbox:** [`PolicyMesh-Stellar/policymesh-studio`](https://github.com/PolicyMesh-Stellar/policymesh-studio)

## Maintainers

| Maintainer | GitHub | Contact |
| :--- | :--- | :--- |
| **PolicyMesh Core** | [@techAlhaji](https://github.com/techAlhaji) | `ademolabuild@gmail.com` |

## Contributing & Security
See [CONTRIBUTING.md](CONTRIBUTING.md) and browse [open issues](https://github.com/PolicyMesh-Stellar/policymesh-studio/issues) by `area:*` label. Configured strictly for **Stellar Testnet** and **unaudited** — see [SECURITY.md](SECURITY.md).

## Contributors

<a href="https://github.com/PolicyMesh-Stellar/policymesh-studio/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=PolicyMesh-Stellar/policymesh-studio" alt="Contributors" />
</a>
