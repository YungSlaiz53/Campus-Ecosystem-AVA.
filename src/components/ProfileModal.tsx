import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  GraduationCap,
  Award,
  Flame,
  BookOpen,
  AlertTriangle,
  FileText,
  Search,
  Calculator,
  Shield,
  Upload,
  LogOut,
  Save,
  Check,
  Calendar,
  Clock,
  History,
  TrendingUp,
  MapPin,
  Heart,
  CheckCircle2
} from 'lucide-react';
import { UserProfile, UserActivityLog } from '../types';
import { updateUserProfile, getUserActivityLogs } from '../services/db';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUserUpdate: (user: UserProfile) => void;
  onLogout: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onUserUpdate,
  onLogout
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'cgpa'>('overview');
  const [name, setName] = useState(user.name);
  const [major, setMajor] = useState(user.major);
  const [year, setYear] = useState(user.year);
  const [avatar, setAvatar] = useState(user.avatar);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activityLogs, setActivityLogs] = useState<UserActivityLog[]>([]);

  useEffect(() => {
    if (isOpen && user.id) {
      loadActivityLogs();
    }
  }, [isOpen, user.id]);

  const loadActivityLogs = async () => {
    const logs = await getUserActivityLogs(user.id);
    setActivityLogs(logs);
  };

  if (!isOpen) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    const updated: UserProfile = {
      ...user,
      name: name.trim() || user.name,
      major: major.trim() || user.major,
      year: year.trim() || user.year,
      avatar: avatar
    };

    const saved = await updateUserProfile(updated);
    onUserUpdate(saved);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setIsEditing(false);
    }, 1200);
  };

  const calculateXpProgress = (xp: number) => {
    const thresholds = [0, 100, 250, 500, 1000, 2000, 3500];
    let currentThreshold = 0;
    let nextThreshold = 100;

    for (let i = 0; i < thresholds.length - 1; i++) {
      if (xp >= thresholds[i]) {
        currentThreshold = thresholds[i];
        nextThreshold = thresholds[i + 1];
      }
    }

    const currentXpInLevel = xp - currentThreshold;
    const levelSpan = nextThreshold - currentThreshold;
    const progressPct = Math.min(100, Math.max(0, Math.round((currentXpInLevel / levelSpan) * 100)));

    return { progressPct, nextThreshold };
  };

  const { progressPct, nextThreshold } = calculateXpProgress(user.experience || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl bg-[#141821] border border-[#2A2E35] rounded-[24px] shadow-2xl overflow-hidden text-white relative max-h-[90vh] flex flex-col">
        {/* Header Bar */}
        <div className="p-6 bg-[#0B0D11] border-b border-[#2A2E35] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#F5C518]/10 text-[#F5C518] border border-[#F5C518]/20">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">Student Progress Profile</h2>
              <p className="text-xs text-[#9CA3AF] font-mono">
                ABU Smart Campus Platform • {user.studentId}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#9CA3AF] hover:text-white rounded-xl hover:bg-[#1A1F29] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 bg-[#0B0D11] border-b border-[#2A2E35] shrink-0 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-t-xl border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'border-[#F5C518] text-[#F5C518] bg-[#141821]'
                : 'border-transparent text-[#9CA3AF] hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            Overview & Stats
          </button>

          <button
            onClick={() => setActiveTab('cgpa')}
            className={`px-4 py-2.5 rounded-t-xl border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'cgpa'
                ? 'border-[#F5C518] text-[#F5C518] bg-[#141821]'
                : 'border-transparent text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            Academic CGPA
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2.5 rounded-t-xl border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'timeline'
                ? 'border-[#F5C518] text-[#F5C518] bg-[#141821]'
                : 'border-transparent text-[#9CA3AF] hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            Activity Timeline ({activityLogs.length})
          </button>
        </div>

        {/* Main Content Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'overview' && (
            <>
              {/* Top Profile Summary Card */}
              <div className="p-6 rounded-[20px] bg-gradient-to-r from-[#0B0D11] to-[#1A1F29] border border-[#2A2E35] flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="relative group">
                    <img
                      src={avatar}
                      alt={user.name}
                      className="w-20 h-20 rounded-full object-cover border-2 border-[#F5C518] bg-[#0B0D11]"
                    />
                    <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#F5C518] text-[#0B0D11] cursor-pointer hover:scale-110 transition-transform shadow-lg">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-white">{user.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5C518]/15 text-[#F5C518] border border-[#F5C518]/30 text-[10px] font-mono font-bold uppercase">
                        Level {user.level || 1} • {user.rank || 'Beginner'}
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] mt-1">{user.major} • {user.year}</p>
                    <p className="text-[11px] font-mono text-[#F5C518] mt-0.5">Reg No: {user.regNumber}</p>
                  </div>
                </div>

                <div className="flex md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-4 py-2 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-xs font-bold text-white transition-colors"
                  >
                    {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                  </button>

                  <button
                    onClick={onLogout}
                    className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>

              {/* Edit Form */}
              {isEditing && (
                <div className="p-5 rounded-[20px] bg-[#0B0D11] border border-[#F5C518]/30 space-y-4">
                  <h4 className="text-xs font-bold text-[#F5C518] uppercase tracking-wider">Edit Personal Details</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Academic Major</label>
                      <input
                        type="text"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Academic Level / Year</label>
                      <input
                        type="text"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSaveProfile}
                      className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-[#F5C518]/20"
                    >
                      {savedSuccess ? <Check className="w-4 h-4 text-[#0B0D11]" /> : <Save className="w-4 h-4" />}
                      <span>{savedSuccess ? 'Changes Saved!' : 'Save Profile Changes'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Level & XP Progression Bar */}
              <div className="p-5 rounded-[20px] bg-[#0B0D11] border border-[#2A2E35] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#F5C518] uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Level {user.level || 1} • {user.rank || 'Beginner'}
                  </span>
                  <span className="text-[#9CA3AF] font-mono">
                    {user.experience || 0} XP / {nextThreshold} XP ({progressPct}% to next level)
                  </span>
                </div>

                <div className="w-full h-3 bg-[#141821] rounded-full overflow-hidden border border-[#2A2E35]">
                  <div
                    className="h-full bg-gradient-to-r from-[#F5C518] to-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Live Metric Cards */}
              <div>
                <h4 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-3">Live Activity Progress</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35]">
                    <div className="text-[#F5C518] mb-1"><Award className="w-4 h-4" /></div>
                    <div className="text-xl font-black font-mono text-white">{user.points.toLocaleString()} <span className="text-xs text-[#F5C518]">PTS</span></div>
                    <div className="text-[10px] text-[#9CA3AF] mt-0.5">Reward Points</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35]">
                    <div className="text-orange-400 mb-1"><Flame className="w-4 h-4" /></div>
                    <div className="text-xl font-black font-mono text-white">{user.streakDays || 0} <span className="text-xs text-orange-400">Days</span></div>
                    <div className="text-[10px] text-[#9CA3AF] mt-0.5">Active Streak</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35]">
                    <div className="text-emerald-400 mb-1"><BookOpen className="w-4 h-4" /></div>
                    <div className="text-xl font-black font-mono text-white">{user.quizzesCompleted || 0}</div>
                    <div className="text-[10px] text-[#9CA3AF] mt-0.5">Quizzes ({user.quizAccuracy || 0}% Acc)</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35]">
                    <div className="text-blue-400 mb-1"><GraduationCap className="w-4 h-4" /></div>
                    <div className="text-xl font-black font-mono text-white">{(user.cgpa || 0.0).toFixed(2)}</div>
                    <div className="text-[10px] text-[#9CA3AF] mt-0.5">Current CGPA</div>
                  </div>
                </div>
              </div>

              {/* Unlocked Achievements / Badges */}
              <div className="p-5 rounded-[20px] bg-[#0B0D11] border border-[#2A2E35] space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                  <span>Earned Achievements & Badges</span>
                  <span className="text-[11px] text-[#F5C518] font-mono">{(user.unlockedBadges || []).length} Badges</span>
                </h4>

                {(user.unlockedBadges || []).length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] italic">No badges unlocked yet. Take quizzes and use campus features to earn badges!</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(user.unlockedBadges || []).map((badge, bIdx) => (
                      <div key={bIdx} className="px-3 py-1.5 rounded-xl bg-[#141821] border border-[#F5C518]/30 text-xs font-bold text-[#F5C518] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#F5C518]" />
                        {badge}
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[10px] text-[#9CA3AF] pt-1 border-t border-[#2A2E35]">
                  Status: Off-chain only. When Avalanche Fuji achievement contracts are deployed, only non-identifying credential hashes will be anchored on-chain — names, registration numbers, and grades stay private off-chain.
                </p>
              </div>
            </>
          )}

          {activeTab === 'cgpa' && (
            <div className="space-y-5">
              <div className="p-5 rounded-[20px] bg-[#0B0D11] border border-[#2A2E35] space-y-4">
                <h4 className="text-xs font-bold text-[#F5C518] uppercase tracking-wider">Academic CGPA Summary</h4>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-[#141821] border border-[#2A2E35]">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Current CGPA</span>
                    <div className="text-2xl font-black text-[#F5C518] font-mono mt-1">{(user.cgpa || 0.0).toFixed(2)}</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141821] border border-[#2A2E35]">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Target Goal</span>
                    <div className="text-2xl font-black text-white font-mono mt-1">{(user.targetCgpa || 0.0).toFixed(2)}</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141821] border border-[#2A2E35]">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Completed Units</span>
                    <div className="text-2xl font-black text-blue-400 font-mono mt-1">{user.completedCredits || 0}</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141821] border border-[#2A2E35]">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Total Grade Points</span>
                    <div className="text-2xl font-black text-purple-400 font-mono mt-1">{user.totalGradePoints || 0}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-white uppercase tracking-wider">Course Results Ledger</h5>
                  {(!user.academicProgress || user.academicProgress.length === 0) ? (
                    <div className="p-6 text-center text-xs text-[#9CA3AF] bg-[#141821] rounded-xl border border-[#2A2E35]">
                      No courses recorded yet. Current CGPA is 0.00. Open the Campus AI Advisor CGPA Calculator to add course grades.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[#2A2E35] bg-[#141821]">
                      <table className="w-full text-left text-xs text-[#9CA3AF]">
                        <thead className="bg-[#0B0D11] text-white text-[11px] uppercase font-bold border-b border-[#2A2E35]">
                          <tr>
                            <th className="p-2.5">Code</th>
                            <th className="p-2.5">Title</th>
                            <th className="p-2.5">Units</th>
                            <th className="p-2.5">Grade</th>
                            <th className="p-2.5">Grade Points</th>
                            <th className="p-2.5">Semester</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2A2E35]">
                          {user.academicProgress.map((c, i) => (
                            <tr key={i} className="hover:bg-[#0B0D11]/50">
                              <td className="p-2.5 font-mono text-white font-bold">{c.courseCode}</td>
                              <td className="p-2.5">{c.courseTitle}</td>
                              <td className="p-2.5 font-mono text-white">{c.creditUnits}</td>
                              <td className="p-2.5 font-mono font-bold text-[#F5C518]">{c.grade}</td>
                              <td className="p-2.5 font-mono text-white">{c.creditUnits * c.gradePoint}</td>
                              <td className="p-2.5">{c.semester}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Real-Time User Activity History</h4>

              {activityLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#9CA3AF] bg-[#0B0D11] rounded-xl border border-[#2A2E35]">
                  No activity logged yet. Take quizzes, submit complaints, or navigate campus to build your activity timeline!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activityLogs.map((log) => (
                    <div key={log.id} className="p-3.5 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-[#F5C518]/10 text-[#F5C518] shrink-0 mt-0.5">
                        <History className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="text-xs font-bold text-white">{log.action}</h5>
                          <span className="text-[10px] font-mono text-[#9CA3AF]">
                            {new Date(log.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-[#9CA3AF] mt-0.5">{log.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Account Metadata Footer */}
          <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex items-center justify-between text-xs text-[#9CA3AF]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F5C518]" />
              <span>Registered: <strong className="text-white">{new Date(user.createdAt || Date.now()).toLocaleDateString()}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F5C518]" />
              <span>Last Active: <strong className="text-white">{new Date(user.lastLogin || Date.now()).toLocaleTimeString()}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
