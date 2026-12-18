# Campus Ecosystem — Avalanche C-Chain Migration Guide

Campus Ecosystem (ABU Zaria) is being incrementally migrated toward **Avalanche C-Chain**, starting with **Avalanche Fuji Testnet** (`43113` / `0xa869`). All existing modules, offline-first IndexedDB storage, AI/Gemma features, and the Dark Obsidian (`#0B0D11` / `#141821`) and Cyber Gold (`#F5C518`) theme are preserved.

---

## 1. Status Overview: Implemented vs. Pending

### Implemented (working now)
- **Centralized Avalanche configuration** (`src/config/avalanche.ts`): Fuji Testnet defaults, network label detection, address validation/shortening, and Snowtrace explorer link builder.
- **Optional EIP-1193 wallet connection** (`src/components/WalletConnectButton.tsx`):
  - Connect and disconnect from MetaMask, Core Wallet, or any injected EIP-1193 wallet (no extra wallet library required).
  - Shortened address display, copy-to-clipboard, and Snowtrace Fuji link.
  - Current network detection and one-click switch/add for Avalanche Fuji Testnet.
  - Handles `accountsChanged`, `chainChanged`, and `disconnect` events.
  - Helpful error messages for missing wallet, rejected requests (`4001`), pending requests (`-32002`), and missing network (`4902`).
  - Completely optional — students can use every campus feature with no wallet installed.
  - Never requests or stores private keys or seed phrases.
- **Prepared Avalanche API endpoints** (`server.ts`):
  - `GET /api/avalanche/config` — public network config, env-driven contract address slots (`null` until deployed), and readiness flags.
  - `GET /api/avalanche/architecture` — documented module readiness and privacy policies.
  - `POST /api/avalanche/wallet/nonce` — generates a cryptographically random, single-use, 5-minute expiring challenge bound to the domain, wallet address, and active Avalanche chain ID.
  - `POST /api/avalanche/wallet/verify` — validates challenge format, domain, chain ID, expiry, and consumes the nonce atomically (anti-replay), then honestly returns **HTTP `501 Not Implemented`** because server-side `ecrecover` and a persistent database are not yet provisioned. Never fakes verification.
- **Security hardening**:
  - Removed hardcoded admin passwords (`1234567890`) from `src/services/db.ts`.
  - Added server-side administrator authentication (`scrypt` hashing + `timingSafeEqual` + opaque Bearer session tokens held strictly in JS memory, never `localStorage`).
  - Added one-time first-run admin password setup (`POST /api/auth/admin/setup`) when `ADMIN_PASSCODE` is unset. Setting `ADMIN_PASSCODE` always overrides any claimed fallback hash.
  - Stopped copying plaintext student passwords into the `userProfile` active session record in IndexedDB.
  - Added strict origin allowlisting on `/api/ollama/health` and `/api/ai/generate` to prevent SSRF against internal or metadata addresses.
  - Restricted `local_gemma_server.py` to loopback (`127.0.0.1`), explicit CORS origin, 1 MB body limit, and optional `LOCAL_GEMMA_API_KEY` bearer authentication.
  - Added baseline Express security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`), disabled `x-powered-by`, and added rate limiting on auth and nonce endpoints.
- **Blockchain architecture types & helpers** (`src/types/avalanche.ts`, `src/services/avalancheService.ts`):
  - TypeScript models separating off-chain student records from future on-chain verification metadata.
  - Non-PII SHA-256 commitment digest helper (`computeAchievementDigest`) for previewing achievement fingerprints locally.
  - Honest UI disclosures in `ProfileModal` and `RewardsModal` clarifying that badges and points remain off-chain.

### Prepared / Pending (not yet live or on-chain)
- Cryptographic EIP-191 signature recovery (`ecrecover`) on the server (requires adding `viem` or `ethers`).
- Persistent server-side database (e.g., PostgreSQL) for nonces, student-wallet links, admin/student accounts, and audit logs.
- Full migration of **student** and **maintenance staff** registration/login from client-side IndexedDB to server-side `scrypt`/Argon2 auth with RBAC and server-verified sessions.
- Server-side authorization checks on every future admin/staff data mutation API once data moves off IndexedDB.
- Smart contracts (none are deployed yet; all contract env vars remain empty):
  - Verifiable Student Achievements registry.
  - Controlled Learn-to-Earn reward distributor.
  - Transparent Campus Funding treasury/escrow.

---

## 2. How to Connect a Wallet

1. Install an EVM-compatible browser wallet such as **MetaMask** or **Core Wallet** (optional).
2. Open Campus Ecosystem and sign in normally.
3. Click **Connect Wallet** in the top header and approve the account request in your wallet.
4. If prompted, approve switching to **Avalanche Fuji Testnet** (or adding it automatically if not yet configured).
5. Click the connected address badge to view your network status, copy your address, open Snowtrace Fuji, test the **Sign Link Challenge (Preview)** flow, or click **Disconnect**.

> **Note on Disconnect:** Clicking **Disconnect** clears the connection state inside Campus Ecosystem. To fully revoke site permissions, disconnect the site inside your wallet extension.

---

## 3. Avalanche Fuji Testnet Configuration

| Setting | Value |
| --- | --- |
| Network Name | Avalanche Fuji Testnet |
| Chain ID (decimal) | `43113` |
| Chain ID (hex) | `0xa869` |
| Native Currency | `AVAX` |
| RPC URL | `https://api.avax-test.network/ext/bc/C/rpc` |
| Block Explorer | `https://testnet.snowtrace.io/` |

---

## 4. Testing the Wallet Connection

1. **No-wallet test:** Open the app in a browser/incognito window with no wallet extension installed. Verify the app loads normally, all campus modules work, and clicking **Connect Wallet** displays a helpful message instead of crashing.
2. **Connect & Fuji switch test:** With MetaMask or Core Wallet installed, click **Connect Wallet**, approve access, and confirm the shortened address and green indicator dot appear when on Fuji (`43113`).
3. **Wrong-network test:** Switch your wallet to Ethereum Mainnet or another network. Verify the header updates to show **Switch to Fuji**, and clicking it restores Fuji.
4. **Account-change & reject test:** Switch accounts in the wallet and verify the header address updates automatically. Reject a connection or switch prompt and confirm a friendly cancellation message appears.
5. **Disconnect test:** Open the wallet popover and click **Disconnect**. Verify the button returns to **Connect Wallet** and campus features continue working.
6. **Challenge preview test:** While on Fuji, click **Sign Link Challenge (Preview)**. Verify the server returns a domain- and chain-bound nonce, the wallet signs it with no gas fee, and `/api/avalanche/wallet/verify` honestly reports `pending_backend_infrastructure` without claiming on-chain verification.

---

## 5. Proposed Smart Contract Architecture

### A. Verifiable Student Achievements
- **Purpose:** Issue tamper-evident credentials for learning milestones.
- **On-chain data only:** `credentialHash` (SHA-256 commitment), issuer address, timestamp, category code, and revocation flag.
- **Strictly off-chain:** Student names, registration numbers, emails, grades, CGPA ledgers, private messages, and location history.

### B. Learn-to-Earn Rewards
- **Purpose:** Preserve existing off-chain campus points while preparing for future controlled AVAX/token incentives.
- **Rules:** No automatic conversion of existing points into cryptocurrency. Requires server-verified eligibility, anti-farming limits, budget caps, and admin approval before any payout contract is enabled.

### C. Campus Funding
- **Purpose:** Transparent project proposals and future community funding.
- **Rules:** Schema only — no deposits, withdrawals, or custody are enabled. Real funding requires a pilot organization, audited escrow or multi-sig treasury contract, milestone release controls, and legal review.

### D. Achievement Verification
- **Purpose:** Public verification of credential hashes against Avalanche C-Chain.
- **Separation:** All blockchain fields (`chainId`, `contractAddress`, `txHash`, `verificationStatus`) remain isolated in `OnChainVerificationMeta` rather than mixed into student profile records.

---

## 6. Wallet-to-Student Signature Verification Flow

```text
1. Client (authenticated student) -> POST /api/avalanche/wallet/nonce { address, chainId }
2. Server creates single-use random nonce (5-min TTL) bound to { domain, chainId, address }
3. User explicitly signs the human-readable message via wallet `personal_sign`
4. Client -> POST /api/avalanche/wallet/verify { address, nonce, signature, chainId }
5. Server atomically consumes the nonce, checks expiry/domain/chainId/address
6. [PENDING] Server recovers signer via EIP-191 ecrecover (`viem`/`ethers`) and confirms match
7. [PENDING] Server binds verified address to the authenticated student record in persistent DB
```

Never trust a raw wallet address sent from the browser without verifying a fresh server-issued signature.

---

## 7. Authentication & Security Requirements

### Addressed in this update
- Hardcoded admin credentials removed from frontend source (`src/services/db.ts`).
- Admin authentication moved to server (`server.ts`) with `scrypt` password hashing, `timingSafeEqual` verification, rate limiting, and in-memory Bearer session tokens.
- One-time admin bootstrap route locked once claimed or when `ADMIN_PASSCODE` is set.
- SSRF allowlist added for Ollama endpoint checks and generations.
- `local_gemma_server.py` restricted to `127.0.0.1`, explicit CORS origin, request size cap, and optional Bearer API key.
- Plaintext passwords stripped from the active `userProfile` session copy in IndexedDB.

### Still required before production
1. Provision a persistent server-side database (PostgreSQL / Cloud SQL / Firestore).
2. Migrate **student** and **maintenance staff** auth out of browser IndexedDB to server-side `scrypt`/Argon2 password hashing, server-verified sessions, and strict role-based authorization on all API routes.
3. Configure `ADMIN_PASSCODE`, `SESSION_SECRET`, `APP_DOMAIN`, and `LOCAL_GEMMA_API_KEY` via server environment variables / Secrets Manager.
4. Set `LOCAL_GEMMA_ALLOWED_ORIGIN` to the exact production origin (never `*`).
5. Add automated tests for auth, nonce replay protection, and wallet linking.

---

## 8. Safely Moving from Fuji Testnet to Avalanche Mainnet

Do **not** switch `AVALANCHE_NETWORK` to `mainnet` until every item below is complete:

1. **Backend & Auth Complete:** Persistent DB, server-side student/staff auth, RBAC, and `ecrecover` verification are live and tested.
2. **Smart Contract Security:** Independent audit, access control (`Ownable`/`AccessControl`), pause switch, replay protection, and full unit/fuzz/integration test coverage on Fuji.
3. **Privacy Review:** Confirmed zero student PII is emitted in contract storage or event logs.
4. **Treasury & Key Management:** Production issuer/admin keys stored in a hardware wallet or multi-sig (e.g., Safe) — never in frontend code or `.env` files on developer laptops.
5. **Network Switch:**
   - Update `AVALANCHE_NETWORK=mainnet`
   - Update `AVALANCHE_MAINNET_RPC` to a reliable HTTPS RPC provider
   - Set verified Mainnet contract addresses in `AVALANCHE_*_CONTRACT`
   - Update frontend `ACTIVE_AVALANCHE_NETWORK` in `src/config/avalanche.ts` to `AVALANCHE_MAINNET_CONFIG` (Chain ID `43114` / `0xa86a`, Explorer `https://snowtrace.io/`)
6. **Monitoring & Incident Plan:** Track RPC errors, failed transactions, and abnormal reward claims with an emergency pause procedure.

---

## 9. Environment Variables Reference

See `.env.example` for the complete list of placeholders. Never commit real secrets or API keys.
