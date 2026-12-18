/**
 * Avalanche client service.
 *
 * - Keeps wallet connection strictly optional.
 * - Never requests, handles, or stores private keys or seed phrases.
 * - Never fakes on-chain verification or token balances.
 */

import { ACTIVE_AVALANCHE_NETWORK, isValidEvmAddress } from '../config/avalanche';
import {
  AvalanchePublicConfigResponse,
  WalletLinkChallenge,
  WalletLinkVerifyResponse,
} from '../types/avalanche';

export async function fetchAvalanchePublicConfig(): Promise<AvalanchePublicConfigResponse | null> {
  try {
    const res = await fetch('/api/avalanche/config');
    if (!res.ok) return null;
    return (await res.json()) as AvalanchePublicConfigResponse;
  } catch {
    return null;
  }
}

export async function requestWalletLinkChallenge(
  address: string,
  chainId: number = ACTIVE_AVALANCHE_NETWORK.chainIdDecimal
): Promise<WalletLinkChallenge> {
  if (!isValidEvmAddress(address)) {
    throw new Error('Invalid EVM wallet address format.');
  }
  const res = await fetch('/api/avalanche/wallet/nonce', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, chainId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not generate wallet verification challenge.');
  }
  return data as WalletLinkChallenge;
}

/**
 * Sends a signed challenge to the backend verification endpoint.
 * NOTE: The backend currently returns status "pending_backend_infrastructure" (HTTP 501)
 * because server-side ECDSA ecrecover and persistent server auth/DB are not yet provisioned.
 */
export async function submitWalletLinkSignature(payload: {
  address: string;
  nonce: string;
  signature: string;
  chainId: number;
}): Promise<WalletLinkVerifyResponse> {
  const res = await fetch('/api/avalanche/wallet/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return {
    verified: Boolean(data.verified) && res.ok,
    status: data.status || (res.ok ? 'verified' : 'rejected'),
    message: data.message || data.error || 'Verification could not be completed.',
    missingRequirements: Array.isArray(data.missingRequirements) ? data.missingRequirements : undefined,
  };
}

/**
 * Computes a non-sensitive SHA-256 commitment digest over an achievement badge title + issue timestamp.
 * Explicitly excludes names, registration numbers, grades, messages, or location history.
 * This is a local preparation helper only — it does NOT write anything to the blockchain.
 */
export async function computeAchievementDigest(
  badgeTitle: string,
  issuedAtIso: string
): Promise<string | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;
  const payload = JSON.stringify({
    schema: 'campus-ecosystem.achievement.v1',
    badgeTitle: badgeTitle.trim(),
    issuedAt: issuedAtIso,
  });
  const encoded = new TextEncoder().encode(payload);
  const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
  const bytes = Array.from(new Uint8Array(buffer));
  return '0x' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
}
