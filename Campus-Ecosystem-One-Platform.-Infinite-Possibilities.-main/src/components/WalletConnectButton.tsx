import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Wallet } from 'lucide-react';

const FUJI_CHAIN_ID = '0xa869';
const FUJI_CHAIN_CONFIG = {
  chainId: FUJI_CHAIN_ID,
  chainName: 'Avalanche Fuji Testnet',
  nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
  rpcUrls: ['https://api.avax-test.network/ext/bc/C/rpc'],
  blockExplorerUrls: ['https://testnet.snowtrace.io/'],
};

interface Eip1193Provider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export const WalletConnectButton: React.FC = () => {
  const [account, setAccount] = useState('');
  const [chainId, setChainId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const refreshWallet = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const [accounts, currentChain] = await Promise.all([
        window.ethereum.request({ method: 'eth_accounts' }) as Promise<string[]>,
        window.ethereum.request({ method: 'eth_chainId' }) as Promise<string>,
      ]);
      setAccount(accounts[0] || '');
      setChainId(currentChain || '');
    } catch {
      // Wallet state is optional; the rest of Campus Ecosystem remains usable.
    }
  }, []);

  useEffect(() => {
    void refreshWallet();
    const provider = window.ethereum;
    if (!provider?.on) return;
    const onAccountsChanged = (value: unknown) => {
      const accounts = Array.isArray(value) ? value as string[] : [];
      setAccount(accounts[0] || '');
      setMessage('');
    };
    const onChainChanged = (value: unknown) => {
      setChainId(String(value || ''));
      setMessage('');
    };
    provider.on('accountsChanged', onAccountsChanged);
    provider.on('chainChanged', onChainChanged);
    return () => {
      provider.removeListener?.('accountsChanged', onAccountsChanged);
      provider.removeListener?.('chainChanged', onChainChanged);
    };
  }, [refreshWallet]);

  const ensureFuji = async () => {
    if (!window.ethereum) throw new Error('Install MetaMask or another EVM wallet to continue.');
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: FUJI_CHAIN_ID }] });
    } catch (error) {
      const walletError = error as { code?: number };
      if (walletError.code !== 4902) throw error;
      await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [FUJI_CHAIN_CONFIG] });
    }
    const updatedChain = await window.ethereum.request({ method: 'eth_chainId' }) as string;
    setChainId(updatedChain);
    if (updatedChain.toLowerCase() !== FUJI_CHAIN_ID) {
      throw new Error('Please switch your wallet to Avalanche Fuji Testnet.');
    }
  };

  const handleConnect = async () => {
    setMessage('');
    if (!window.ethereum) {
      setMessage('No EVM wallet detected. Install MetaMask to connect.');
      return;
    }
    setBusy(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' }) as string[];
      if (!accounts?.[0]) throw new Error('Wallet connection was not approved.');
      setAccount(accounts[0]);
      await ensureFuji();
      setMessage('Connected to Avalanche Fuji Testnet.');
    } catch (error) {
      const walletError = error as { message?: string };
      setMessage(walletError.message || 'Wallet connection failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchNetwork = async () => {
    setMessage('');
    setBusy(true);
    try {
      await ensureFuji();
      setMessage('Switched to Avalanche Fuji Testnet.');
    } catch (error) {
      const walletError = error as { message?: string };
      setMessage(walletError.message || 'Could not switch network.');
    } finally {
      setBusy(false);
    }
  };

  const onFuji = chainId.toLowerCase() === FUJI_CHAIN_ID;

  return (
    <div className="relative flex flex-col items-end">
      {!account ? (
        <button
          type="button"
          onClick={handleConnect}
          disabled={busy}
          className="flex items-center gap-2 rounded-full border border-[#E84142]/40 bg-[#E84142]/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84142]/20 disabled:opacity-60"
          title="Connect an EVM wallet and select Avalanche Fuji Testnet"
        >
          <Wallet className="h-4 w-4 text-[#E84142]" />
          <span className="hidden sm:inline">{busy ? 'Connecting…' : 'Connect Wallet'}</span>
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <span className={`hidden lg:inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${onFuji ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'}`}>
            {onFuji ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
            {onFuji ? 'Fuji Testnet' : 'Wrong network'}
          </span>
          {onFuji ? (
            <span className="rounded-full border border-[#E84142]/40 bg-[#E84142]/10 px-3 py-2 text-xs font-bold text-white" title={account}>
              <Wallet className="mr-1 inline h-3.5 w-3.5 text-[#E84142]" />{shortAddress(account)}
            </span>
          ) : (
            <button type="button" onClick={handleSwitchNetwork} disabled={busy} className="rounded-full bg-[#E84142] px-3 py-2 text-xs font-bold text-white hover:bg-[#cf3537] disabled:opacity-60">
              {busy ? 'Switching…' : 'Switch to Fuji'}
            </button>
          )}
        </div>
      )}
      {message && <span role="status" className="absolute right-0 top-full z-50 mt-2 max-w-[260px] rounded-lg border border-[#2A2E35] bg-[#141821] px-3 py-2 text-[10px] text-[#D1D5DB] shadow-xl">{message}</span>}
    </div>
  );
};
