# Campus Ecosystem — Avalanche Migration

## Current milestone: wallet connectivity (Fuji testnet)

The app now offers an optional injected EVM wallet connection in the authenticated header. It supports MetaMask and compatible EIP-1193 wallets, requests account access only after a user click, and switches/adds Avalanche Fuji Testnet (chain ID `43113`). No wallet is required to use the existing campus features.

### Fuji configuration

- Network: Avalanche Fuji Testnet
- Chain ID: `43113` (`0xa869`)
- RPC: `https://api.avax-test.network/ext/bc/C/rpc`
- Explorer: `https://testnet.snowtrace.io/`
- Currency: AVAX

### Security boundaries

- Never request or store a seed phrase or private key.
- Do not put student names, registration numbers, grades, private messages, or precise location history on-chain.
- Wallet connection is not authentication and does not prove a student's university identity.
- Do not issue rewards or deploy contracts to mainnet until contract access controls, replay protection, accounting, and tests have been reviewed.

## Next implementation milestones

1. Replace browser-only password storage and hardcoded admin credentials with server-side authentication, password hashing, secure sessions, and role-based authorization.
2. Add a wallet-to-student linking flow with an explicit signature challenge (nonce, domain, expiry) and server-side verification. Never treat a connected address alone as an authenticated student.
3. Implement and test an achievement registry that stores only non-identifying credential hashes and issuer/revocation metadata.
4. Add controlled rewards only after defining funding, eligibility, rate limits, anti-farming rules, and admin approval.
5. Add transparent campus funding only with a real pilot organization, documented custody model, and withdrawal controls.

## Manual smoke test

1. Open Campus Ecosystem in a browser with MetaMask installed.
2. Sign in using the current application flow.
3. Select **Connect Wallet** in the header and approve the account request.
4. Approve switching to Avalanche Fuji Testnet, or approve adding it if it is not yet in the wallet.
5. Confirm the connected address and Fuji status appear in the header.
6. Change accounts or networks in the wallet and confirm the header updates.
7. Reload the app and confirm the wallet reconnects only to an already-authorized account; the app must still work if no wallet is installed or connected.

This milestone connects the wallet only. It does not yet submit transactions or deploy smart contracts.
