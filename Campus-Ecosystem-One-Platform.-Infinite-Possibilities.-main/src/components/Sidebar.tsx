import React from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  AlertTriangle,
  Map,
  Compass,
  Cpu,
  Gift,
  HelpCircle,
  WifiOff
} from 'lucide-react';
import { ModuleId, UserProfile } from '../types';
import { Database } from 'lucide-react';

interface SidebarProps {
  user: UserProfile;
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  onOpenAiStatus: () => void;
  onOpenRewards: () => void;
  onOpenKnowledgeSearch?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeModule,
  onSelectModule,
  onOpenAiStatus,
  onOpenRewards,
  onOpenKnowledgeSearch
}) => {

  const navItems = [
    {
      id: 'dashboard' as ModuleId,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Overview & Stats'
    },
    {
      id: 'lte' as ModuleId,
      label: 'Learn to Earn',
      icon: GraduationCap,
      badge: 'Quizzes',
      desc: 'PDF Notes & Quizzes'
    },
    {
      id: 'pulse' as ModuleId,
      label: 'Campus Pulse',
      icon: AlertTriangle,
      badge: 'Live',
      desc: 'Facility Issues & Complaints'
    },
    {
      id: 'navigator' as ModuleId,
      label: 'Campus Navigator',
      icon: Map,
      badge: 'Map',
      desc: 'Buildings & Navigation'
    },
    {
      id: 'advisor' as ModuleId,
      label: 'Campus Advisor',
      icon: Compass,
      badge: 'AI',
      desc: 'Career, CGPA & Wellness'
    },
    ...(user?.role === 'admin' ? [{
      id: 'admin' as ModuleId,
      label: 'Admin Portal',
      icon: Cpu,
      badge: 'System',
      desc: 'Users, Logs & Backup'
    }] : []),
    ...(user?.role === 'maintenance' ? [{
      id: 'maintenance' as ModuleId,
      label: 'Maintenance Portal',
      icon: Cpu,
      badge: 'Staff',
      desc: 'Estate & Repairs'
    }] : [])
  ];

  return (
    <aside id="sidebar-navigation" className="w-16 md:w-64 bg-[#0B0D11] border-r border-[#2A2E35] flex flex-col justify-between p-3.5 shrink-0 select-none">
      {/* Primary Navigation List */}
      <div className="space-y-2">
        <div className="px-3 py-2 text-[10px] uppercase font-bold text-[#9CA3AF] tracking-[0.2em] hidden md:block">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => onSelectModule(item.id)}
              className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-2xl transition-all duration-200 group text-left ${
                isActive
                  ? 'bg-[#141821] text-white border border-[#F5C518]/40 shadow-lg shadow-[#F5C518]/5 font-semibold'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#141821]/60 border border-transparent'
              }`}
            >
              <div
                className={`p-2 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#F5C518] text-[#0B0D11]'
                    : 'bg-[#141821] text-[#9CA3AF] group-hover:text-[#F5C518] group-hover:bg-[#1C2230]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="hidden md:block flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold uppercase ${
                        isActive
                          ? 'bg-[#F5C518]/20 text-[#F5C518] border border-[#F5C518]/30'
                          : 'bg-[#2A2E35] text-[#9CA3AF]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-[#9CA3AF] truncate leading-tight mt-0.5">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer Info & Quick Utilities */}
      <div className="space-y-2.5 pt-3 border-t border-[#2A2E35]">
        {/* Offline & Ollama Banner */}
        <div className="hidden md:block p-4 rounded-[20px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center gap-2 mb-1.5">
            <WifiOff className="w-3.5 h-3.5 text-[#F5C518]" />
            <span className="text-xs font-bold text-white">Offline Local Engine</span>
          </div>
          <p className="text-[10px] text-[#9CA3AF] leading-relaxed" style={{ fontFamily: 'Times New Roman', fontStyle: 'italic' }}>
            Local Ollama & Gemma-4 processing active. Zero cloud dependencies.
          </p>
          <button
            onClick={onOpenAiStatus}
            className="mt-3 w-full py-1.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-[10px] font-bold uppercase tracking-wider text-[#F5C518] transition-colors"
          >
            Configure Engine
          </button>
        </div>

        {/* Universal ABU Knowledge Search Button */}
        {onOpenKnowledgeSearch && (
          <button
            onClick={onOpenKnowledgeSearch}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#141821] hover:bg-[#181E2A] border border-[#2A2E35] text-white hover:text-[#F5C518] transition-all text-left"
          >
            <Database className="w-4 h-4 text-[#F5C518] shrink-0" />
            <span className="text-xs font-bold hidden md:inline">ABU Knowledge Base</span>
          </button>
        )}

        {/* Perks Link */}

        <button
          onClick={onOpenRewards}
          className="w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-gradient-to-r from-[#F5C518]/10 to-amber-500/10 border border-[#F5C518]/20 text-[#F5C518] hover:bg-[#F5C518]/20 transition-all text-left"
        >
          <Gift className="w-4 h-4 shrink-0" />
          <span className="text-xs font-bold hidden md:inline">Redeem Campus Perks</span>
        </button>
      </div>
    </aside>
  );
};
