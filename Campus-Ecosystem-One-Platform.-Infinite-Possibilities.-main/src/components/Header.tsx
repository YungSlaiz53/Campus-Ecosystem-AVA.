import React from 'react';
import {
  Sparkles,
  Flame,
  Award,
  Search,
  Bot,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { UserProfile, AiConfig, ModuleId } from '../types';
import { WalletConnectButton } from './WalletConnectButton';

interface HeaderProps {
  user: UserProfile;
  aiConfig: AiConfig;
  onOpenAiStatus: () => void;
  onOpenRewards: () => void;
  onOpenProfile: () => void;
  onOpenKnowledgeSearch?: (query?: string) => void;
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  aiConfig,
  onOpenAiStatus,
  onOpenRewards,
  onOpenProfile,
  onOpenKnowledgeSearch,
  activeModule,
  onSelectModule,
  searchQuery,
  onSearchChange
}) => {
  return (
    <header id="header-bar" className="h-20 border-b border-[#2A2E35] bg-[#0B0D11] px-6 md:px-10 flex items-center justify-between sticky top-0 z-30 shrink-0">
      {/* Brand & Active Breadcrumb */}
      <div className="flex items-center gap-4">
        <div 
          onClick={() => onSelectModule('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-11 h-11 bg-[#F5C518] rounded-xl flex items-center justify-center text-[#0B0D11] font-black text-xl shadow-lg shadow-[#F5C518]/20 group-hover:scale-105 transition-transform">
            CE
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              Campus <span className="text-[#F5C518]">Ecosystem</span>
            </h1>
            <p className="text-[10px] text-[#9CA3AF] uppercase tracking-[0.2em] font-mono font-medium">
              campus-ecosystem.abu • ABU Smart Campus
            </p>
          </div>
        </div>
      </div>

      {/* Global Quick Search */}
      <div className="hidden md:flex items-center relative max-w-xs w-full">
        <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onOpenKnowledgeSearch) {
              onOpenKnowledgeSearch(searchQuery);
            }
          }}
          placeholder="Search ABU knowledge, handbooks, maps..."
          className="w-full bg-[#141821] border border-[#2A2E35] rounded-full pl-10 pr-20 py-2 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518] transition-colors"
        />
        {onOpenKnowledgeSearch && (
          <button
            onClick={() => onOpenKnowledgeSearch(searchQuery)}
            className="absolute right-2 px-2 py-1 bg-[#F5C518] hover:bg-[#d9ae14] text-[#0B0D11] text-[10px] font-bold rounded-full transition-colors flex items-center space-x-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>Search</span>
          </button>
        )}
      </div>


      {/* Status, Points & Profile Actions */}
      <div className="flex items-center gap-3 space-x-2 sm:space-x-4">

        {/* Study Streak */}
        <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold">
          <Flame className="w-4 h-4 text-orange-400 fill-orange-400/20" />
          <span>{user.streakDays}d Streak</span>
        </div>

        {/* Optional Avalanche wallet connection; student app remains usable without a wallet. */}
        <WalletConnectButton />

        {/* Reward Points Button */}
        <button
          id="reward-points-button"
          onClick={onOpenRewards}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5C518]/10 border border-[#F5C518]/30 hover:bg-[#F5C518]/20 text-[#F5C518] text-xs font-bold transition-all shadow-sm shadow-[#F5C518]/10"
        >
          <Award className="w-4 h-4" />
          <span>{user.points.toLocaleString()} PTS</span>
        </button>

        {/* User Profile Clickable */}
        <div
          onClick={onOpenProfile}
          className="flex items-center gap-3 pl-2 border-l border-[#2A2E35] cursor-pointer group hover:opacity-90 transition-opacity"
          title="Click to view & edit student profile"
        >
          <div className="text-right hidden xl:block">
            <div className="flex items-center justify-end gap-1.5">
              <p className="text-xs font-bold text-white leading-tight group-hover:text-[#F5C518] transition-colors">{user.name}</p>
              <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase ${
                user.role === 'admin' ? 'bg-purple-500/20 text-purple-300' :
                user.role === 'maintenance' ? 'bg-amber-500/20 text-amber-300' :
                'bg-[#F5C518]/20 text-[#F5C518]'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] font-mono leading-tight">{user.regNumber || user.studentId}</p>
          </div>
          <img
            src={user.avatar}
            alt={user.name}
            className="w-10 h-10 rounded-full bg-[#2A2E35] border-2 border-[#F5C518] object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      </div>
    </header>
  );
};
