/**
 * Avalanche Blockchain Integration Types (Prepared Architecture).
 *
 * IMPORTANT:
 * - No smart contracts are deployed yet.
 * - On-chain verification metadata is kept strictly separate from student PII
 *   (no names, registration numbers, grades, private messages, or precise locations on-chain).
 * - Existing Campus Ecosystem points are NOT cryptocurrency and are NOT auto-converted to AVAX.
 */

export type AvalancheDeploymentStatus = 'not_deployed' | 'testnet_deployed' | 'mainnet_deployed';

export type OnChainVerificationStatus =
  | 'off_chain_only'
  | 'pending_signature'
  | 'pending_backend_verification'
  | 'submitted'
  | 'verified_on_chain'
  | 'revoked';

/** Minimal EIP-1193 injected provider interface (MetaMask / Core / Rabby / etc.). */
export interface Eip1193Provider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
  isAvalanche?: boolean;
}

export interface WalletConnectionState {
  address: string;
  chainIdHex: string;
  chainIdDecimal: number | null;
  isConnected: boolean;
  isOnTargetNetwork: boolean;
  providerAvailable: boolean;
}

/** Server-issued single-use nonce challenge bound to domain and Avalanche network. */
export interface WalletLinkChallenge {
  nonce: string;
  address: string;
  domain: string;
  chainId: number;
  network: string;
  message: string;
  issuedAt: string;
  expiresAt: string;
  expiresInSeconds: number;
}

export interface WalletLinkVerifyResponse {
  verified: boolean;
  status: 'pending_backend_infrastructure' | 'rejected' | 'verified';
  message: string;
  missingRequirements?: string[];
}

/** Separate metadata record for any future on-chain transaction / proof. */
export interface OnChainVerificationMeta {
  chainId: number;
  contractAddress?: string;
  txHash?: string;
  blockNumber?: number;
  credentialHash?: string;
  verificationStatus: OnChainVerificationStatus;
  verifiedAt?: string;
}

/**
 * A. Verifiable Student Achievements (Architecture Only)
 * Only non-sensitive digest/hash and issuer/revocation metadata belong on-chain.
 * Personal student data (name, regNumber, grades, messages) MUST stay off-chain.
 */
export interface VerifiableAchievementRecord {
  achievementId: string;
  badgeTitle: string;
  category: 'academic' | 'streak' | 'campus_pulse' | 'career' | 'explorer';
  issuedAt: string;
  /** SHA-256 commitment over non-PII achievement payload + random salt. */
  offChainHash?: string;
  /** Separate optional on-chain proof metadata (null until contracts exist). */
  onChainProof: OnChainVerificationMeta | null;
}

/**
 * B. Learn-to-Earn Controlled Reward Intent (Architecture Only)
 * Kept separate from normal Campus Ecosystem points; no automatic crypto conversion.
 */
export interface LearnToEarnRewardIntent {
  intentId: string;
  sourcePoints: number;
  rewardUnit: 'AVAX' | 'CAMPUS_TOKEN';
  status: 'not_eligible' | 'planned_off_chain' | 'awaiting_admin_approval' | 'disbursed';
  note: string;
  onChainProof: OnChainVerificationMeta | null;
}

/**
 * C. Campus Funding Project Schema (Architecture Only)
 * Read-only proposal structure — no deposits, withdrawals, or custody are active.
 */
export interface CampusFundingProject {
  projectId: string;
  title: string;
  department: string;
  description: string;
  targetAmountAvax: number;
  raisedAmountAvax: number;
  status: 'draft' | 'planned' | 'open' | 'completed';
  custodyModel: 'none_not_live' | 'multisig_treasury' | 'smart_contract_escrow';
  onChainProof: OnChainVerificationMeta | null;
}

export interface AvalanchePublicConfigResponse {
  network: {
    key: 'fuji' | 'mainnet';
    name: string;
    chainId: number;
    chainIdHex: string;
    currency: string;
    rpcUrl: string;
    explorerUrl: string;
    isTestnet: boolean;
  };
  contracts: {
    achievements: string | null;
    rewards: string | null;
    campusFunding: string | null;
  };
  readiness: {
    walletConnection: 'ready';
    nonceChallengeApi: 'ready_in_memory';
    signatureVerification: 'pending_ecrecover_and_db';
    verifiableAchievements: AvalancheDeploymentStatus;
    learnToEarnRewards: AvalancheDeploymentStatus;
    campusFunding: AvalancheDeploymentStatus;
  };
}
