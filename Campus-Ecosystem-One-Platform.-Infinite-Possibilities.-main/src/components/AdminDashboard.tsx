import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Search,
  RotateCcw,
  Ban,
  Trash2,
  Download,
  Upload,
  Plus,
  Bell,
  Activity,
  FileText,
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Database,
  RefreshCw,
  LogOut,
  UserCheck,
  Trophy
} from 'lucide-react';
import { UserProfile, Announcement, SystemLog } from '../types';
import { AdminKnowledgeImporter } from './AdminKnowledgeImporter';
import {
  getAllUsers,
  performFullSystemReset,
  resetUserProgress,
  resetCampusLeaderboard,
  toggleUserStatus,
  deleteUser,
  getAnnouncements,
  saveAnnouncement,
  deleteAnnouncement,
  getSystemLogs,
  exportDatabaseBackup,
  importDatabaseBackup,
  addSystemLog,
  resetStudentCgpa,
  resetStudentAllStats,
  getUserActivityLogs
} from '../services/db';

interface AdminDashboardProps {
  currentAdmin: UserProfile;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdmin,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'knowledge' | 'announcements' | 'logs' | 'database'>('students');
  const [users, setUsers] = useState<UserProfile[]>([]);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // New Announcement Form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<'info' | 'warning' | 'urgent'>('info');

  // Selected User Modal for detail view
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const uList = await getAllUsers();
      setUsers(uList);

      const annList = await getAnnouncements();
      setAnnouncements(annList);

      const logList = await getSystemLogs();
      setLogs(logList);
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.regNumber.toLowerCase().includes(q) ||
      u.studentId.toLowerCase().includes(q) ||
      u.major.toLowerCase().includes(q)
    );
  });

  const handleResetProgress = async (u: UserProfile) => {
    if (window.confirm(`Reset ALL progress for ${u.name} (${u.regNumber}) to ZERO?`)) {
      const updated = await resetUserProgress(u.id);
      if (updated) {
        setActionSuccess(`Progress reset for ${u.name}`);
        loadAdminData();
        setTimeout(() => setActionSuccess(''), 2000);
      }
    }
  };

  const handleToggleStatus = async (u: UserProfile) => {
    const updated = await toggleUserStatus(u.id);
    if (updated) {
      setActionSuccess(`Status for ${u.name} set to ${updated.status}`);
      loadAdminData();
      setTimeout(() => setActionSuccess(''), 2000);
    }
  };

  const handleDeleteUser = async (u: UserProfile) => {
    if (window.confirm(`Are you sure you want to permanently delete user ${u.name}?`)) {
      await deleteUser(u.id);
      setActionSuccess(`User ${u.name} deleted.`);
      loadAdminData();
      setTimeout(() => setActionSuccess(''), 2000);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      type: newType,
      createdAt: new Date().toISOString(),
      author: currentAdmin.name
    };

    await saveAnnouncement(ann);
    await addSystemLog('ANNOUNCEMENT_CREATED', `Created announcement: ${newTitle}`);
    setNewTitle('');
    setNewContent('');
    loadAdminData();
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await deleteAnnouncement(id);
    await addSystemLog('ANNOUNCEMENT_DELETED', `Deleted announcement ${id}`);
    loadAdminData();
  };

  const handleExportBackup = async () => {
    const backupJson = await exportDatabaseBackup();
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus_ecosystem_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        const success = await importDatabaseBackup(result);
        if (success) {
          setActionSuccess('Database restored successfully!');
          loadAdminData();
          setTimeout(() => setActionSuccess(''), 2500);
        } else {
          alert('Failed to restore database from backup file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handlePerformSystemReset = async () => {
    if (window.confirm('CRITICAL WARNING: Are you sure you want to perform a FULL SYSTEM RESET?\n\nThis will permanently delete ALL student accounts, staff accounts, quiz history, complaints, lecture notes, and logs, leaving ONLY Administrator accounts (CEM-Admin1 & CEM-Admin2).')) {
      await performFullSystemReset();
      alert('System successfully reset to clean Day One state! Redirecting to Registration Page...');
      onLogout();
    }
  };

  const handleResetLeaderboard = async () => {
    if (
      window.confirm(
        'LEADERBOARD RESET CONFIRMATION:\n\nAre you sure you want to reset the Campus Leaderboard?\n\nThis will reset all student reward points, study streaks, quiz totals, and rankings back to zero while preserving student accounts, profiles, uploaded documents, and complaints.'
      )
    ) {
      await resetCampusLeaderboard(currentAdmin.name || 'CEM-Admin1');
      alert('Campus Leaderboard has been reset to zero successfully!');
      await loadAdminData();
    }
  };

  // Metrics
  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalPoints = users.reduce((acc, u) => acc + (u.points || 0), 0);
  const totalQuizzes = users.reduce((acc, u) => acc + (u.quizzesCompleted || 0), 0);
  const totalComplaints = users.reduce((acc, u) => acc + (u.complaintsFiled || 0), 0);

  return (
    <div id="admin-dashboard-view" className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto text-white">
      {/* Top Header Banner */}
      <div className="p-8 rounded-[24px] bg-gradient-to-r from-purple-950 via-[#141821] to-[#0B0D11] border border-purple-500/30 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold uppercase rounded-full border border-purple-500/40 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                SYSTEM ADMINISTRATOR DASHBOARD
              </span>
              <span className="text-xs text-[#9CA3AF] font-mono">campus-ecosystem.abu</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Root System Controller
            </h1>
            <p className="text-xs md:text-sm text-[#9CA3AF]">
              Logged in as <strong className="text-white">{currentAdmin.name}</strong> ({currentAdmin.regNumber}). Manage students, announcements & system backups.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadAdminData}
              className="px-4 py-2.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-xs font-bold text-white transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Admin</span>
            </button>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#9CA3AF]">Registered Students</span>
            <Users className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white">{totalStudents}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Unique Reg Numbers</p>
        </div>

        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#9CA3AF]">Reward Points Issued</span>
            <Award className="w-5 h-5 text-[#F5C518]" />
          </div>
          <div className="text-3xl font-black font-mono text-[#F5C518]">{totalPoints.toLocaleString()}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Total across all users</p>
        </div>

        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#9CA3AF]">Quizzes Passed</span>
            <BookOpen className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white">{totalQuizzes}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Campus-wide attempts</p>
        </div>

        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#9CA3AF]">Complaints Filed</span>
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white">{totalComplaints}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Campus Pulse tickets</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#2A2E35] pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('students')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'students'
              ? 'bg-[#F5C518] text-[#0B0D11] shadow-lg shadow-[#F5C518]/10'
              : 'bg-[#141821] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Student Directory ({filteredUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('knowledge')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'knowledge'
              ? 'bg-[#F5C518] text-[#0B0D11] shadow-lg shadow-[#F5C518]/10'
              : 'bg-[#141821] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>ABU Knowledge Importer</span>
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'announcements'
              ? 'bg-[#F5C518] text-[#0B0D11] shadow-lg shadow-[#F5C518]/10'
              : 'bg-[#141821] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Announcements ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'logs'
              ? 'bg-[#F5C518] text-[#0B0D11] shadow-lg shadow-[#F5C518]/10'
              : 'bg-[#141821] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Event Logs ({logs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'database'
              ? 'bg-[#F5C518] text-[#0B0D11] shadow-lg shadow-[#F5C518]/10'
              : 'bg-[#141821] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Database Backup</span>
        </button>
      </div>

      {/* Tab: Knowledge Base Importer */}
      {activeTab === 'knowledge' && <AdminKnowledgeImporter />}


      {/* Tab 1: Student Management */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search by Name or Registration Number (e.g. U22CS1045)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
              />
            </div>

            <p className="text-xs text-[#9CA3AF]">
              Showing <strong className="text-white">{filteredUsers.length}</strong> accounts
            </p>
          </div>

          <div className="rounded-[24px] bg-[#141821] border border-[#2A2E35] overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#9CA3AF]">
                <thead className="bg-[#0B0D11] text-[#9CA3AF] uppercase font-mono border-b border-[#2A2E35]">
                  <tr>
                    <th className="px-5 py-3.5">Student Info</th>
                    <th className="px-5 py-3.5">Reg Number</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Points / Level</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2E35]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#1C2230]/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-9 h-9 rounded-full object-cover border border-[#2A2E35] bg-[#0B0D11]"
                          />
                          <div>
                            <div className="font-bold text-white text-sm">{u.name}</div>
                            <div className="text-[10px] text-[#9CA3AF]">{u.major} • {u.year}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-white font-bold">
                        {u.regNumber}
                      </td>

                      <td className="px-5 py-4 font-mono">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          u.role === 'maintenance' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          'bg-[#2A2E35] text-[#9CA3AF]'
                        }`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-mono">
                        <div className="text-[#F5C518] font-bold">{u.points.toLocaleString()} PTS</div>
                        <div className="text-[10px] text-[#9CA3AF]">Lvl {u.level || 1} ({u.rank || 'Scholar'})</div>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'pending_approval'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : u.status === 'suspended'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {u.status === 'pending_approval' ? 'PENDING APPROVAL' : u.status === 'suspended' ? 'SUSPENDED' : 'ACTIVE'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {u.status === 'pending_approval' && (
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors flex items-center gap-1"
                              title="Approve Staff Account"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          <button
                            onClick={() => setSelectedUser(u)}
                            className="p-2 rounded-lg bg-[#2A2E35] hover:bg-[#343A42] text-xs font-semibold text-white transition-colors"
                            title="View Full Profile & Stats"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>

                          {u.role === 'student' && (
                            <>
                              <button
                                onClick={() => handleResetProgress(u)}
                                className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-colors"
                                title="Reset Progress to ZERO"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleToggleStatus(u)}
                                className={`p-2 rounded-lg transition-colors ${
                                  u.status === 'suspended'
                                    ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                    : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20'
                                }`}
                                title={u.status === 'suspended' ? 'Reactivate Student' : 'Suspend Student'}
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                                title="Delete User Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Announcements Manager */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#F5C518]" />
              Broadcast New Announcement
            </h3>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Semester Exam Schedule Released"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Priority Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                >
                  <option value="info">Info Notice</option>
                  <option value="warning">Important Warning</option>
                  <option value="urgent">Urgent Announcement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Content</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter details for the student body..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F5C518]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs transition-all shadow-lg shadow-[#F5C518]/10"
              >
                Post Announcement
              </button>
            </form>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white">Active Campus Announcements ({announcements.length})</h3>

            <div className="space-y-3">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-5 rounded-[20px] bg-[#141821] border border-[#2A2E35] flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${
                        ann.type === 'urgent' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        ann.type === 'warning' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                        {ann.type}
                      </span>
                      <span className="text-[10px] text-[#9CA3AF]">By {ann.author} • {new Date(ann.createdAt).toLocaleDateString()}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{ann.title}</h4>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{ann.content}</p>
                  </div>

                  <button
                    onClick={() => handleDeleteAnnouncement(ann.id)}
                    className="p-2 text-[#9CA3AF] hover:text-red-400 rounded-lg hover:bg-[#2A2E35] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: System Event Logs */}
      {activeTab === 'logs' && (
        <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Audit Event Logs ({logs.length})</h3>
            <span className="text-xs font-mono text-[#F5C518]">Real-time Localhost Tracker</span>
          </div>

          <div className="space-y-2 font-mono text-xs max-h-[500px] overflow-y-auto pr-2">
            {logs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex items-center justify-between">
                <div>
                  <span className="text-[#F5C518] font-bold">{log.action}: </span>
                  <span className="text-white">{log.details}</span>
                  {log.userRegNumber && (
                    <span className="text-[#9CA3AF] ml-2">[{log.userRegNumber}]</span>
                  )}
                </div>

                <span className="text-[10px] text-[#9CA3AF] shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Database Backup & Restore */}
      {activeTab === 'database' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-[24px] bg-[#141821] border border-[#F5C518]/30 space-y-4">
            <div className="p-3 rounded-xl bg-[#F5C518]/10 text-[#F5C518] w-fit">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Reset Campus Leaderboard</h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Reset all student points, study streaks, quiz totals, and rankings to zero while preserving student accounts, profiles, documents, and complaints.
            </p>

            <button
              onClick={handleResetLeaderboard}
              className="px-5 py-3 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-[#F5C518]/10 w-fit"
            >
              <Trophy className="w-4 h-4" />
              <span>Reset Leaderboard</span>
            </button>
          </div>

          <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 w-fit">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Export Local Backup</h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Download a full JSON snapshot of all IndexedDB users, quiz attempts, complaints, notes and logs.
            </p>

            <button
              onClick={handleExportBackup}
              className="px-5 py-3 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-white font-bold text-xs flex items-center gap-2 transition-all w-fit"
            >
              <Download className="w-4 h-4" />
              <span>Export Database JSON</span>
            </button>
          </div>

          <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit">
              <Upload className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Restore Backup</h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Upload a previously exported JSON backup file to overwrite or restore local campus records into IndexedDB.
            </p>

            <label className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-purple-600/20 cursor-pointer w-fit">
              <Upload className="w-4 h-4" />
              <span>Select Backup File</span>
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>

          <div className="p-6 rounded-[24px] bg-[#141821] border border-red-500/30 space-y-4">
            <div className="p-3 rounded-xl bg-red-500/10 text-red-400 w-fit">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Full System Reset</h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Reset application to clean Day One state. Deletes all students, staff, tickets, and logs, preserving only Admin accounts.
            </p>

            <button
              onClick={handlePerformSystemReset}
              className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-red-600/20 w-fit"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Day One System Reset</span>
            </button>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#141821] border border-[#2A2E35] rounded-[24px] p-6 space-y-4 text-white relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
              <h3 className="text-base font-bold text-white">Student Academic & Activity Overview</h3>
              <button onClick={() => setSelectedUser(null)} className="text-[#9CA3AF] hover:text-white">✕</button>
            </div>

            <div className="flex items-center gap-4">
              <img src={selectedUser.avatar} className="w-14 h-14 rounded-full border border-[#F5C518]" />
              <div>
                <h4 className="font-bold text-white text-base">{selectedUser.name}</h4>
                <p className="text-xs text-[#F5C518] font-mono">Reg: {selectedUser.regNumber}</p>
                <p className="text-[11px] text-[#9CA3AF]">{selectedUser.major} • {selectedUser.year}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Current CGPA:</span><span className="font-bold font-mono text-[#F5C518]">{(selectedUser.cgpa || 0.0).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Target CGPA:</span><span className="font-bold font-mono text-white">{(selectedUser.targetCgpa || 0.0).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Completed Units / Grade Points:</span><span className="font-bold font-mono text-white">{selectedUser.completedCredits || 0} Units ({selectedUser.totalGradePoints || 0} GP)</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Reward Points:</span><span className="font-bold text-[#F5C518]">{selectedUser.points} PTS</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Level / Rank:</span><span className="font-bold text-white">Lvl {selectedUser.level || 1} ({selectedUser.rank || 'Beginner'})</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Quizzes Passed:</span><span className="font-bold text-white">{selectedUser.quizzesCompleted || 0} ({selectedUser.quizAccuracy || 0}% Accuracy)</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Lecture Notes Uploaded:</span><span className="font-bold text-white">{selectedUser.totalUploads || 0}</span></div>
              <div className="flex justify-between"><span className="text-[#9CA3AF]">Complaints Filed:</span><span className="font-bold text-white">{selectedUser.complaintsFiled || 0}</span></div>
            </div>

            <div className="pt-2 border-t border-[#2A2E35] space-y-2">
              <h5 className="text-xs font-bold text-[#F5C518] uppercase tracking-wider">Administrative Reset Controls</h5>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={async () => {
                    if (window.confirm(`Reset CGPA to 0.00 for ${selectedUser.name}?`)) {
                      const updated = await resetStudentCgpa(selectedUser.id);
                      if (updated) {
                        setSelectedUser(updated);
                        loadAdminData();
                        setActionSuccess(`CGPA reset to 0.00 for ${selectedUser.name}`);
                        setTimeout(() => setActionSuccess(''), 2000);
                      }
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-400 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset CGPA to 0.00</span>
                </button>

                <button
                  onClick={async () => {
                    if (window.confirm(`Reset ALL statistics and progress for ${selectedUser.name}?`)) {
                      const updated = await resetStudentAllStats(selectedUser.id);
                      if (updated) {
                        setSelectedUser(updated);
                        loadAdminData();
                        setActionSuccess(`All stats reset for ${selectedUser.name}`);
                        setTimeout(() => setActionSuccess(''), 2000);
                      }
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Stats</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="w-full py-2.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-xs font-bold text-white mt-2"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
