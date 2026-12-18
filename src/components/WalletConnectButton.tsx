import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  ACTIVE_AVALANCHE_NETWORK,
  getAddEthereumChainParams,
  getExplorerAddressUrl,
  getNetworkLabel,
  parseChainId,
  shortenAddress,
} from '../config/avalanche';
import { Eip1193Provider } from '../types/avalanche';
import {
  requestWalletLinkChallenge,
  submitWalletLinkSignature,
} from '../services/avalancheService';

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

interface WalletError {
  code?: number;
  message?: string;
}

function getFriendlyWalletError(error: unknown, fallback: string): string {
  const walletError = (error || {}) as WalletError;
  if (walletError.code === 4001) {
    return 'Request cancelled in your wallet.';
  }
  if (walletError.code === -32002) {
    return 'A wallet request is already pending. Open your wallet extension to continue.';
  }
  if (walletError.code === -32603) {
    return 'Wallet RPC error. Please try again.';
  }
  return walletError.message || fallback;
}

export const WalletConnectButton: React.FC = () => {
  const [account, setAccount] = useState('');
  const [chainId, setChainId] = useState('');
  const [providerAvailable, setProviderAvailable] = useState<boolean>(false);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'info' | 'success' | 'warning' | 'error'>('info');
  const [linkStatusText, setLinkStatusText] = useState('');
  const disconnectedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'info' | 'success' | 'warning' | 'error' = 'info') => {
      setMessage(text);
      setMessageTone(tone);
    },
    []
  );

  const refreshWallet = useCallback(async () => {
    const provider = typeof window !== 'undefined' ? window.ethereum : undefined;
    setProviderAvailable(Boolean(provider));
    if (!provider || disconnectedRef.current) return;
    try {
      const [accounts, currentChain] = await Promise.all([
        provider.request({ method: 'eth_accounts' }) as Promise<string[]>,
        provider.request({ method: 'eth_chainId' }) as Promise<string>,
      ]);
      if (!disconnectedRef.current) {
        setAccount(Array.isArray(accounts) && accounts[0] ? accounts[0] : '');
        setChainId(typeof currentChain === 'string' ? currentChain : '');
      }
    } catch {
      // Wallet state is optional; the rest of Campus Ecosystem remains fully usable.
    }
  }, []);

  useEffect(() => {
    void refreshWallet();
    const provider = typeof window !== 'undefined' ? window.ethereum : undefined;
    if (!provider?.on) return;

    const onAccountsChanged = (value: unknown) => {
      const accounts = Array.isArray(value) ? (value as string[]) : [];
      if (!accounts[0]) {
        setAccount('');
        setMenuOpen(false);
        setLinkStatusText('');
        showToast('Wallet disconnected from extension.', 'info');
      } else {
        disconnectedRef.current = false;
        setAccount(accounts[0]);
        setLinkStatusText('');
        showToast(`Account switched to ${shortenAddress(accounts[0])}.`, 'info');
      }
    };

    const onChainChanged = (value: unknown) => {
      const nextChain = typeof value === 'string' ? value : String(value || '');
      setChainId(nextChain);
      setLinkStatusText('');
      const onTarget = parseChainId(nextChain) === ACTIVE_AVALANCHE_NETWORK.chainIdDecimal;
      showToast(
        onTarget
          ? `Switched to ${ACTIVE_AVALANCHE_NETWORK.chainName}.`
          : `Network changed to ${getNetworkLabel(nextChain)}.`,
        onTarget ? 'success' : 'warning'
      );
    };

    const onDisconnect = () => {
      setAccount('');
      setMenuOpen(false);
      setLinkStatusText('');
      showToast('Wallet provider disconnected.', 'info');
    };

    provider.on('accountsChanged', onAccountsChanged);
    provider.on('chainChanged', onChainChanged);
    provider.on('disconnect', onDisconnect);
    return () => {
      provider.removeListener?.('accountsChanged', onAccountsChanged);
      provider.removeListener?.('chainChanged', onChainChanged);
      provider.removeListener?.('disconnect', onDisconnect);
    };
  }, [refreshWallet, showToast]);

  // Close popover when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  // Auto-dismiss transient toast message
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 5000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const ensureFuji = async () => {
    const provider = typeof window !== 'undefined' ? window.ethereum : undefined;
    if (!provider) {
      throw new Error('No EVM wallet detected. Install MetaMask or Core Wallet to connect.');
    }
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ACTIVE_AVALANCHE_NETWORK.chainIdHex }],
      });
    } catch (error) {
      const walletError = (error || {}) as WalletError;
      if (walletError.code !== 4902) {
        throw error;
      }
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [getAddEthereumChainParams(ACTIVE_AVALANCHE_NETWORK)],
      });
    }
    const updatedChain = (await provider.request({ method: 'eth_chainId' })) as string;
    setChainId(updatedChain || '');
    if (parseChainId(updatedChain) !== ACTIVE_AVALANCHE_NETWORK.chainIdDecimal) {
      throw new Error(`Please switch your wallet to ${ACTIVE_AVALANCHE_NETWORK.chainName}.`);
    }
  };

  const handleConnect = async () => {
    setMessage('');
    const provider = typeof window !== 'undefined' ? window.ethereum : undefined;
    if (!provider) {
      setProviderAvailable(false);
      showToast(
        'No EVM wallet detected. Install MetaMask or Core Wallet (optional — app works without a wallet).',
        'warning'
      );
      return;
    }

    setBusy(true);
    try {
      disconnectedRef.current = false;
      const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[];
      if (!Array.isArray(accounts) || !accounts[0]) {
        throw new Error('No account was approved by your wallet.');
      }
      setAccount(accounts[0]);
      setProviderAvailable(true);

      const currentChain = (await provider.request({ method: 'eth_chainId' })) as string;
      setChainId(currentChain || '');

      if (parseChainId(currentChain) !== ACTIVE_AVALANCHE_NETWORK.chainIdDecimal) {
        try {
          await ensureFuji();
          showToast(`Connected to ${ACTIVE_AVALANCHE_NETWORK.chainName}.`, 'success');
        } catch (switchError) {
          showToast(
            `Wallet connected on ${getNetworkLabel(currentChain)}. ${getFriendlyWalletError(
              switchError,
              'Switch to Avalanche Fuji Testnet when ready.'
            )}`,
            'warning'
          );
        }
      } else {
        showToast(`Connected to ${ACTIVE_AVALANCHE_NETWORK.chainName}.`, 'success');
      }
    } catch (error) {
      showToast(getFriendlyWalletError(error, 'Wallet connection failed.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchNetwork = async () => {
    setMessage('');
    setBusy(true);
    try {
      await ensureFuji();
      showToast(`Switched to ${ACTIVE_AVALANCHE_NETWORK.chainName}.`, 'success');
    } catch (error) {
      showToast(getFriendlyWalletError(error, 'Could not switch to Avalanche Fuji Testnet.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = () => {
    disconnectedRef.current = true;
    setAccount('');
    setMenuOpen(false);
    setLinkStatusText('');
    showToast('Disconnected from Campus Ecosystem. Revoke site permissions in your wallet to fully unlink.', 'info');
  };

  const handleCopyAddress = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not copy address to clipboard.', 'warning');
    }
  };

  const handleRequestLinkSignature = async () => {
    const provider = typeof window !== 'undefined' ? window.ethereum : undefined;
    if (!provider || !account) return;
    setBusy(true);
    setLinkStatusText('');
    try {
      const challenge = await requestWalletLinkChallenge(
        account,
        ACTIVE_AVALANCHE_NETWORK.chainIdDecimal
      );
      const signature = (await provider.request({
        method: 'personal_sign',
        params: [challenge.message, account],
      })) as string;

      const result = await submitWalletLinkSignature({
        address: account,
        nonce: challenge.nonce,
        signature,
        chainId: challenge.chainId,
      });

      setLinkStatusText(result.message);
      showToast(
        result.verified
          ? 'Wallet signature verified by server.'
          : 'Challenge signed. Server verification requires backend DB & ecrecover setup.',
        result.verified ? 'success' : 'warning'
      );
    } catch (error) {
      showToast(getFriendlyWalletError(error, 'Signature request failed.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const onFuji = parseChainId(chainId) === ACTIVE_AVALANCHE_NETWORK.chainIdDecimal;
  const explorerUrl = account ? getExplorerAddressUrl(account, ACTIVE_AVALANCHE_NETWORK) : null;
  const currentNetworkLabel = getNetworkLabel(chainId);

  const toastToneClasses: Record<typeof messageTone, string> = {
    info: 'border-[#2A2E35] text-[#D1D5DB]',
    success: 'border-emerald-500/40 text-emerald-300',
    warning: 'border-amber-500/40 text-amber-300',
    error: 'border-red-500/40 text-red-300',
  };

  return (
    <div ref={containerRef} className="relative flex flex-col items-end">
      {!account ? (
        <button
          type="button"
          onClick={handleConnect}
          disabled={busy}
          className="flex items-center gap-2 rounded-full border border-[#F5C518]/35 bg-[#141821] px-3 py-2 text-xs font-bold text-white transition-colors hover:border-[#F5C518] hover:bg-[#1C2230] disabled:opacity-60"
          title={
            providerAvailable
              ? 'Connect an optional EVM wallet (Avalanche Fuji Testnet)'
              : 'Optional: install MetaMask or Core Wallet to connect to Avalanche Fuji'
          }
        >
          <Wallet className="h-4 w-4 text-[#F5C518]" />
          <span className="hidden sm:inline">{busy ? 'Connecting…' : 'Connect Wallet'}</span>
        </button>
      ) : (
        <div className="flex items-center gap-2">
          {!onFuji && (
            <button
              type="button"
              onClick={handleSwitchNetwork}
              disabled={busy}
              className="rounded-full bg-[#F5C518] px-3 py-2 text-xs font-bold text-[#0B0D11] transition-colors hover:bg-[#d9ae14] disabled:opacity-60"
            >
              {busy ? 'Switching…' : 'Switch to Fuji'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full border border-[#F5C518]/40 bg-[#141821] px-3 py-2 text-xs font-bold text-white transition-colors hover:border-[#F5C518] hover:bg-[#1C2230]"
            title={account}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span
              className={`h-2 w-2 rounded-full ${onFuji ? 'bg-emerald-400' : 'bg-amber-400'}`}
              aria-hidden="true"
            />
            <span className="font-mono">{shortenAddress(account)}</span>
          </button>
        </div>
      )}

      {menuOpen && account && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[#2A2E35] bg-[#141821] p-4 text-xs text-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                Connected Wallet (Optional)
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-white">
                {shortenAddress(account)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="rounded-lg border border-[#2A2E35] bg-[#0B0D11] p-2 text-[#9CA3AF] transition-colors hover:border-[#F5C518]/40 hover:text-[#F5C518]"
              title="Copy full address"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl border border-[#2A2E35] bg-[#0B0D11] px-3 py-2">
              <span className="text-[11px] text-[#9CA3AF]">Network</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                  onFuji ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {onFuji ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5" />
                )}
                {onFuji ? 'Fuji (43113)' : currentNetworkLabel}
              </span>
            </div>

            {!onFuji && (
              <button
                type="button"
                onClick={handleSwitchNetwork}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C518] px-3 py-2 text-xs font-bold text-[#0B0D11] transition-colors hover:bg-[#d9ae14] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                Switch to Avalanche Fuji
              </button>
            )}

            <button
              type="button"
              onClick={handleRequestLinkSignature}
              disabled={busy || !onFuji}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2A2E35] bg-[#0B0D11] px-3 py-2 text-[11px] font-semibold text-[#D1D5DB] transition-colors hover:border-[#F5C518]/40 hover:text-white disabled:opacity-50"
              title="Tests the prepared server nonce challenge flow (verification is not yet active on-chain)"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5C518]" />
              Sign Link Challenge (Preview)
            </button>

            {linkStatusText && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-[10px] leading-relaxed text-amber-200">
                {linkStatusText}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              {explorerUrl ? (
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5C518] hover:underline"
                >
                  Snowtrace
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-red-300 transition-colors hover:bg-red-500/20"
              >
                <LogOut className="h-3 w-3" />
                Disconnect
              </button>
            </div>

            <p className="border-t border-[#2A2E35] pt-2 text-[10px] leading-snug text-[#9CA3AF]">
              Wallet connection is optional and does not replace student login. No private keys are ever requested.
            </p>
          </div>
        </div>
      )}

      {message && (
        <span
          role="status"
          className={`absolute right-0 top-full z-50 mt-2 max-w-[280px] rounded-xl border bg-[#141821] px-3 py-2 text-[10px] leading-snug shadow-xl ${toastToneClasses[messageTone]}`}
        >
          {message}
        </span>
      )}
    </div>
  );
};
