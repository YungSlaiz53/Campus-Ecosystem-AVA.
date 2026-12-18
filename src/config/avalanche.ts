/**
 * Avalanche C-Chain Network Configuration (single source of truth).
 *
 * Defaults to Avalanche Fuji Testnet (chain ID 43113 / 0xa869).
 * Mainnet config is documented for future migration only — it is NOT active by default.
 * No deployed contract addresses are invented here.
 */

export interface AvalancheNetworkConfig {
  key: 'fuji' | 'mainnet';
  chainIdDecimal: number;
  chainIdHex: string;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
  isTestnet: boolean;
}

export const AVALANCHE_FUJI_CONFIG: AvalancheNetworkConfig = {
  key: 'fuji',
  chainIdDecimal: 43113,
  chainIdHex: '0xa869',
  chainName: 'Avalanche Fuji Testnet',
  nativeCurrency: {
    name: 'AVAX',
    symbol: 'AVAX',
    decimals: 18,
  },
  rpcUrls: ['https://api.avax-test.network/ext/bc/C/rpc'],
  blockExplorerUrls: ['https://testnet.snowtrace.io/'],
  isTestnet: true,
};

export const AVALANCHE_MAINNET_CONFIG: AvalancheNetworkConfig = {
  key: 'mainnet',
  chainIdDecimal: 43114,
  chainIdHex: '0xa86a',
  chainName: 'Avalanche C-Chain',
  nativeCurrency: {
    name: 'AVAX',
    symbol: 'AVAX',
    decimals: 18,
  },
  rpcUrls: ['https://api.avax.network/ext/bc/C/rpc'],
  blockExplorerUrls: ['https://snowtrace.io/'],
  isTestnet: false,
};

export const ACTIVE_AVALANCHE_NETWORK: AvalancheNetworkConfig = AVALANCHE_FUJI_CONFIG;

export function getAddEthereumChainParams(config: AvalancheNetworkConfig = ACTIVE_AVALANCHE_NETWORK) {
  return {
    chainId: config.chainIdHex,
    chainName: config.chainName,
    nativeCurrency: config.nativeCurrency,
    rpcUrls: config.rpcUrls,
    blockExplorerUrls: config.blockExplorerUrls,
  };
}

export function isValidEvmAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function shortenAddress(address: string): string {
  if (!isValidEvmAddress(address)) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function parseChainId(chainIdHexOrDec: string | number | null | undefined): number | null {
  if (chainIdHexOrDec === null || chainIdHexOrDec === undefined || chainIdHexOrDec === '') {
    return null;
  }
  if (typeof chainIdHexOrDec === 'number') {
    return Number.isFinite(chainIdHexOrDec) ? chainIdHexOrDec : null;
  }
  const trimmed = chainIdHexOrDec.trim();
  const parsed = trimmed.startsWith('0x') || trimmed.startsWith('0X')
    ? parseInt(trimmed, 16)
    : parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getNetworkLabel(chainIdHex: string): string {
  const id = parseChainId(chainIdHex);
  if (id === 43113) return 'Avalanche Fuji Testnet';
  if (id === 43114) return 'Avalanche Mainnet';
  if (id === 1) return 'Ethereum Mainnet';
  if (id === 11155111) return 'Ethereum Sepolia';
  if (id === 137) return 'Polygon';
  if (id === 56) return 'BNB Smart Chain';
  return id !== null ? `Chain ${id}` : 'Unknown Network';
}

export function getExplorerAddressUrl(
  address: string,
  config: AvalancheNetworkConfig = ACTIVE_AVALANCHE_NETWORK
): string | null {
  if (!isValidEvmAddress(address)) return null;
  const base = config.blockExplorerUrls[0];
  if (!base || !base.startsWith('https://')) return null;
  return `${base.replace(/\/+$/, '')}/address/${address}`;
}
