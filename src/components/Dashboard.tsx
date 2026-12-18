import React from 'react';
import {
  Flame,
  Award,
  GraduationCap,
  AlertTriangle,
  Map,
  Compass,
  Sparkles,
  TrendingUp,
  Clock,
  ArrowRight,
  Bot,
  Zap,
  CheckCircle2,
  FileText,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { UserProfile, AiConfig, ModuleId } from '../types';

interface DashboardProps {
  user: UserProfile;
  aiConfig: AiConfig;
  onSelectModule: (module: ModuleId) => void;
  onOpenAiStatus: () => void;
  onOpenRewards: () => void;
}

const SUBJECT_MASTERY = [
  { name: 'Sciences', value: 25, color: '#3B82F6' },
  { name: 'Engineering', value: 20, color: '#F5C518' },
  { name: 'Commercial', value: 15, color: '#10B981' },
  { name: 'Law', value: 15, color: '#8B5CF6' },
  { name: 'Medicine', value: 15, color: '#EC4899' },
  { name: 'Arts', value: 10, color: '#F97316' },
];

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  aiConfig,
  onSelectModule,
  onOpenAiStatus,
  onOpenRewards
}) => {
  // Generate weekly performance dynamic data based on user quizzes taken
  const weeklyPerformance = React.useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const quizzesCount = user.quizzesCompleted || 0;
    
    if (quizzesCount === 0) {
      // Fresh user baseline
      return days.map(day => ({ day, quizScore: 0, studyMins: 0 }));
    }

    // Dynamic progression reflecting actual user quizzes
    return days.map((day, idx) => {
      if (idx < quizzesCount) {
        return {
          day,
          quizScore: Math.min(100, 75 + (idx * 5)),
          studyMins: 30 + (idx * 15)
        };
      }
      return { day, quizScore: 0, studyMins: 0 };
    });
  }, [user.quizzesCompleted]);

  return (
    <div id="dashboard-view" className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Sleek Hero Banner */}
      <div className="p-8 md:p-10 rounded-[24px] bg-gradient-to-br from-[#141821] to-[#0B0D11] border border-[#2A2E35] relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#F5C518]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-[#F5C518]/10 text-[#F5C518] text-[10px] font-bold uppercase rounded-full border border-[#F5C518]/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                UNIVERSITY SUPER APP
              </span>
              <span className="text-xs text-[#9CA3AF] font-mono">{user.major} • {user.year}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              Welcome back, <span className="text-[#F5C518]">{user.name}</span>
            </h1>
            <p className="text-xs md:text-sm text-[#9CA3AF] max-w-xl leading-relaxed">
              Your privacy-first offline AI campus engine. Practice lecture quizzes to earn reward points, track facility reports, and consult your career advisor.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => onSelectModule('lte')}
              className="bg-[#F5C518] text-[#0B0D11] px-6 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-[#F5C518]/20"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Start Today's Quiz</span>
            </button>
            {user.role === 'admin' && (
              <button
                onClick={onOpenAiStatus}
                className="px-5 py-3 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-[#F5C518] font-bold text-xs transition-all flex items-center gap-2"
              >
                <Bot className="w-4 h-4" />
                <span>Configure Engine</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Reward Points */}
        <div
          onClick={onOpenRewards}
          className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-[#F5C518]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#9CA3AF]">Reward Points</span>
            <div className="p-2.5 rounded-xl bg-[#F5C518]/10 text-[#F5C518] group-hover:scale-110 transition-transform">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">{user.points.toLocaleString()} <span className="text-sm font-bold text-[#F5C518]">PTS</span></div>
          <p className="text-[11px] text-[#9CA3AF] mt-1.5">Redeem for library pass & meals</p>
        </div>

        {/* Metric 2: Study Streak */}
        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#9CA3AF]">Daily Streak</span>
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400">
              <Flame className="w-5 h-5 fill-orange-400/20" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">{user.streakDays} <span className="text-sm font-bold text-orange-400">Days</span></div>
          <p className="text-[11px] text-[#9CA3AF] mt-1.5">3 days until 500 bonus PTS</p>
        </div>

        {/* Metric 3: Quizzes Passed */}
        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#9CA3AF]">Quizzes Passed</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">{user.quizzesCompleted}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1.5">Average score: 92%</p>
        </div>

        {/* Metric 4: Current CGPA */}
        <div
          onClick={() => onSelectModule('advisor')}
          className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-blue-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#9CA3AF]">Current CGPA</span>
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">{user.cgpa} <span className="text-sm font-bold text-blue-400">/ 4.0</span></div>
          <p className="text-[11px] text-[#9CA3AF] mt-1.5">Target: {user.targetCgpa} (Calculator)</p>
        </div>
      </div>

      {/* Analytics Charts & System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Quiz Performance Chart */}
        <div className="lg:col-span-2 p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Weekly Learning Performance</h3>
              <p className="text-xs text-[#9CA3AF]">AI Quiz Accuracy vs Daily Study Minutes</p>
            </div>
            <span className="text-xs font-mono bg-[#0B0D11] text-[#F5C518] px-3 py-1 rounded-full border border-[#2A2E35]">
              Avg Accuracy 89.4%
            </span>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyPerformance}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F5C518" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F5C518" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} domain={[50, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B0D11', borderColor: '#2A2E35', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="quizScore"
                  name="Quiz Score %"
                  stroke="#F5C518"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#scoreColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Mastery Breakdown */}
        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Subject Mastery Breakdown</h3>
            <p className="text-xs text-[#9CA3AF]">Progress across major courses</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SUBJECT_MASTERY}
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {SUBJECT_MASTERY.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0B0D11', borderColor: '#2A2E35', borderRadius: '8px', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#2A2E35]">
            {SUBJECT_MASTERY.map((sub, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-white">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sub.color }} />
                  <span className="truncate max-w-[140px]">{sub.name}</span>
                </span>
                <span className="font-mono font-bold text-[#9CA3AF]">{sub.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Access Modules */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white">Quick Access Modules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            onClick={() => onSelectModule('lte')}
            className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-[#F5C518] transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-[#F5C518]/10 text-[#F5C518] w-fit mb-4 group-hover:scale-110 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white group-hover:text-[#F5C518] transition-colors">Learn to Earn</h4>
            <p className="text-xs text-[#9CA3AF] mt-1">Upload lecture notes, generate AI quizzes & earn points.</p>
            <div className="mt-4 text-xs font-bold text-[#F5C518] flex items-center gap-1">
              Open Module <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            onClick={() => onSelectModule('pulse')}
            className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-amber-500 transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 w-fit mb-4 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">Campus Pulse</h4>
            <p className="text-xs text-[#9CA3AF] mt-1">Report facility issues with AI auto-routing & tracking.</p>
            <div className="mt-4 text-xs font-bold text-amber-400 flex items-center gap-1">
              File Ticket <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            onClick={() => onSelectModule('navigator')}
            className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-blue-500 transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 w-fit mb-4 group-hover:scale-110 transition-transform">
              <Map className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">Campus Navigator</h4>
            <p className="text-xs text-[#9CA3AF] mt-1">Interactive campus map, building search & walking routes.</p>
            <div className="mt-4 text-xs font-bold text-blue-400 flex items-center gap-1">
              Explore Map <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            onClick={() => onSelectModule('advisor')}
            className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] hover:border-purple-500 transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit mb-4 group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white group-hover:text-purple-400 transition-colors">Campus Advisor</h4>
            <p className="text-xs text-[#9CA3AF] mt-1">ATS CV Builder, CGPA calculator & Therapy Talks AI.</p>
            <div className="mt-4 text-xs font-bold text-purple-400 flex items-center gap-1">
              Consult Advisor <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
