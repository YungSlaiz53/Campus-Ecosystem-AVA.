import React, { useState, useEffect } from 'react';
import { X, Award, Check, Lock, Gift, BookOpen, Coffee, Printer, Dumbbell, Sparkles } from 'lucide-react';
import { UserProfile, RewardPerk } from '../types';
import { REWARD_PERKS } from '../data/mockData';
import { redeemPerk, getRedeemedPerks } from '../services/db';

interface RewardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUserUpdate: (updated: UserProfile) => void;
}

export const RewardsModal: React.FC<RewardsModalProps> = ({
  isOpen,
  onClose,
  user,
  onUserUpdate
}) => {
  const [redeemed, setRedeemed] = useState<RewardPerk[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'my-perks'>('catalog');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<{ title: string; code: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadRedeemed();
    }
  }, [isOpen]);

  const loadRedeemed = async () => {
    const list = await getRedeemedPerks();
    setRedeemed(list);
  };

  if (!isOpen) return null;

  const handleRedeem = async (perk: RewardPerk) => {
    if (user.points < perk.pointsCost) return;
    setLoadingId(perk.id);

    const success = await redeemPerk(perk);
    setLoadingId(null);

    if (success) {
      onUserUpdate({
        ...user,
        points: user.points - perk.pointsCost
      });
      await loadRedeemed();
      setSuccessCode({ title: perk.title, code: perk.code });
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className="w-5 h-5 text-blue-400" />;
      case 'Coffee': return <Coffee className="w-5 h-5 text-amber-400" />;
      case 'Printer': return <Printer className="w-5 h-5 text-emerald-400" />;
      case 'Dumbbell': return <Dumbbell className="w-5 h-5 text-purple-400" />;
      default: return <Gift className="w-5 h-5 text-[#F5C518]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#141821] border border-[#2A2E35] w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative text-white max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2E35] pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[#F5C518]/15 text-[#F5C518] border border-[#F5C518]/30">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Campus Reward Perks & Store</h3>
              <p className="text-xs text-[#9CA3AF]">Earn points by taking AI quizzes & reporting campus issues</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-[#F5C518]/10 border border-[#F5C518]/30 text-[#F5C518] font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>{user.points.toLocaleString()} PTS Available</span>
            </div>
            <button
              onClick={onClose}
              className="text-[#9CA3AF] hover:text-white p-1 rounded-lg hover:bg-[#2A2E35] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 mb-4 bg-[#0B0D11] p-1 rounded-xl border border-[#2A2E35] shrink-0">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'catalog'
                ? 'bg-[#141821] text-white border border-[#F5C518]/30 shadow-sm'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Perk Store Catalog
          </button>
          <button
            onClick={() => setActiveTab('my-perks')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'my-perks'
                ? 'bg-[#141821] text-white border border-[#F5C518]/30 shadow-sm'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <span>My Redeemed Passes</span>
            {redeemed.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#F5C518] text-[#0B0D11] text-[10px] font-bold">
                {redeemed.length}
              </span>
            )}
          </button>
        </div>

        {/* Success Popup */}
        {successCode && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 mb-4 flex items-center justify-between animate-in zoom-in-95">
            <div>
              <div className="text-xs font-bold text-white mb-0.5">Successfully Redeemed: {successCode.title}!</div>
              <div className="text-xs font-mono">Voucher Code: <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40">{successCode.code}</span></div>
            </div>
            <button
              onClick={() => setSuccessCode(null)}
              className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold"
            >
              Done
            </button>
          </div>
        )}

        {/* Content List */}
        <div className="overflow-y-auto flex-1 space-y-3 pr-1">
          {activeTab === 'catalog' ? (
            REWARD_PERKS.map((perk) => {
              const isAlreadyRedeemed = redeemed.some(r => r.id === perk.id);
              const canAfford = user.points >= perk.pointsCost;

              return (
                <div
                  key={perk.id}
                  className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex items-center justify-between gap-4 hover:border-[#F5C518]/30 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 rounded-xl bg-[#141821] border border-[#2A2E35]">
                      {getIcon(perk.icon)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{perk.title}</h4>
                      <p className="text-xs text-[#9CA3AF] mt-0.5">{perk.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs font-mono font-bold text-[#F5C518]">
                          {perk.pointsCost} PTS
                        </span>
                        <span className="text-[10px] bg-[#2A2E35] text-[#9CA3AF] px-2 py-0.5 rounded uppercase">
                          {perk.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isAlreadyRedeemed ? (
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                        <Check className="w-4 h-4" />
                        Redeemed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRedeem(perk)}
                        disabled={!canAfford || loadingId === perk.id}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          canAfford
                            ? 'bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] shadow-md shadow-[#F5C518]/20'
                            : 'bg-[#2A2E35] text-[#9CA3AF] cursor-not-allowed'
                        }`}
                      >
                        {!canAfford ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            Need {perk.pointsCost - user.points} PTS
                          </>
                        ) : (
                          <>
                            <Gift className="w-4 h-4" />
                            Redeem
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            redeemed.length === 0 ? (
              <div className="p-8 text-center text-[#9CA3AF] text-xs">
                You haven't redeemed any campus passes yet. Earn points by taking quizzes in <span className="text-[#F5C518]">Learn to Earn</span>!
              </div>
            ) : (
              redeemed.map((perk) => (
                <div key={perk.id} className="p-4 rounded-xl bg-[#0B0D11] border border-emerald-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                      {getIcon(perk.icon)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{perk.title}</div>
                      <div className="text-[11px] text-[#9CA3AF]">Voucher Code: <span className="font-mono text-emerald-400 font-bold">{perk.code}</span></div>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded font-bold uppercase">
                    Active Pass
                  </span>
                </div>
              ))
            )
          )}
        </div>

        <p className="mt-4 pt-3 border-t border-[#2A2E35] text-[10px] text-[#9CA3AF] leading-relaxed">
          Campus Reward Points are off-chain campus points for perks and passes. They are not cryptocurrency and are not automatically converted into AVAX or on-chain tokens.
        </p>
      </div>
    </div>
  );
};
