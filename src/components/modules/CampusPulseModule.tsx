import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Plus,
  ThumbsUp,
  CheckCircle2,
  Clock,
  Wrench,
  Search,
  Building2,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  UserCheck,
  User,
  Camera,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { ComplaintTicket, ComplaintCategory, ComplaintUrgency, TicketStatus } from '../../types';
import { UserProfile } from '../../types';
import { getAllComplaints, saveComplaintTicket, updateComplaintStatus, toggleUpvoteComplaint, recordUserActivity } from '../../services/db';
import { analyzeComplaint } from '../../services/aiService';
import { CAMPUS_BUILDINGS } from '../../data/mockData';

interface CampusPulseModuleProps {
  user?: UserProfile;
  onUserUpdate?: (u: UserProfile) => void;
}

export const CampusPulseModule: React.FC<CampusPulseModuleProps> = ({ user, onUserUpdate }) => {
  const [complaints, setComplaints] = useState<ComplaintTicket[]>([]);
  const [viewMode, setViewMode] = useState<'student' | 'admin'>('student');
  const [isFiling, setIsFiling] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState(CAMPUS_BUILDINGS[0].id);
  const [imageEvidence, setImageEvidence] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  // Filter State
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    const list = await getAllComplaints();
    setComplaints(list);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageEvidence(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileComplaint = async () => {
    setFormError(null);
    if (!title.trim() || !description.trim()) {
      setFormError('Please fill in the title and description.');
      return;
    }

    if (!imageEvidence) {
      setFormError('Photo evidence / proof is COMPULSORY for submitting a Campus Pulse ticket!');
      return;
    }

    if (user && user.points < 100) {
      setFormError(`Insufficient Points! Submitting a ticket costs 100 PTS. You currently have ${user.points} PTS. Complete quizzes in Learn to Earn to earn non-withdrawable campus points.`);
      return;
    }

    setIsAnalyzingAi(true);

    try {
      const bld = CAMPUS_BUILDINGS.find(b => b.id === selectedBuilding);
      const locName = location || bld?.name || 'Campus Grounds';

      const aiAnalysis = await analyzeComplaint(title, description, locName);

      const ticket: ComplaintTicket = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        title,
        description,
        category: aiAnalysis.category,
        urgency: aiAnalysis.urgency,
        location: locName,
        buildingId: selectedBuilding,
        imageEvidence: imageEvidence,
        reportedBy: user ? `${user.name} (${user.regNumber})` : 'Alex Vance (U22CS1045)',
        reportedAt: new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
        status: 'Submitted',
        aiSuggestedDepartment: aiAnalysis.suggestedDepartment,
        aiEstimatedTurnaround: aiAnalysis.estimatedTurnaround,
        aiActionPlan: aiAnalysis.actionPlan,
        upvotes: 1,
        hasUpvoted: true
      };

      await saveComplaintTicket(ticket);
      if (user && onUserUpdate) {
        const updated = await recordUserActivity(
          user.id,
          'Submitted Campus Pulse Ticket',
          `Filed ticket #${ticket.id} (-100 PTS used for submission cost)`,
          {
            complaintsFiled: (user.complaintsFiled || 0) + 1,
            complaintsPending: (user.complaintsPending || 0) + 1
          },
          -100, // Deduct 100 PTS
          10
        );
        if (updated) onUserUpdate(updated);
      }
      await loadTickets();
      setIsFiling(false);
      setTitle('');
      setDescription('');
      setLocation('');
      setImageEvidence(null);
      setFormError(null);
    } catch (err) {
      console.error('Failed to submit complaint:', err);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleUpvote = async (id: string) => {
    await toggleUpvoteComplaint(id);
    await loadTickets();
  };

  const handleStatusChange = async (id: string, newStatus: TicketStatus) => {
    await updateComplaintStatus(id, newStatus, `Status updated to ${newStatus} by Campus Estate Admin.`);
    await loadTickets();
  };

  const getUrgencyBadge = (urgency: ComplaintUrgency) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'High': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'Low': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'Submitted': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Under Review': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Technician Dispatched': return 'bg-[#F5C518]/20 text-[#F5C518] border-[#F5C518]/40';
      case 'Resolved': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  const filteredTickets = complaints.filter(t => {
    const matchesCat = categoryFilter === 'All' || t.category === categoryFilter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div id="campus-pulse-module" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-white">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#141821] border border-[#2A2E35]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">Campus Pulse Facilities</h2>
              <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-bold">
                AI Auto-Dispatch
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">
              Report facility hazards, broken equipment or hostel issues. Gemma 4 AI automatically categorizes and dispatches tickets to campus technicians.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Ticket Redemption Points Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5C518]/10 border border-[#F5C518]/30 text-[#F5C518] text-xs font-mono font-bold">
            <Sparkles className="w-4 h-4 text-[#F5C518]" />
            <span>Redeemable Tickets: {Math.floor((user?.points || 0) / 100)} Tickets ({user?.points || 0} PTS)</span>
          </div>

          {/* View Toggle */}
          <div className="bg-[#0B0D11] p-1 rounded-xl border border-[#2A2E35] flex items-center gap-1">
            <button
              onClick={() => setViewMode('student')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'student' ? 'bg-[#141821] text-white border border-[#2A2E35]' : 'text-[#9CA3AF]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Student View
            </button>
            <button
              onClick={() => setViewMode('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'admin' ? 'bg-[#141821] text-[#F5C518] border border-[#F5C518]/30' : 'text-[#9CA3AF]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Admin Maintenance
            </button>
          </div>

          <button
            onClick={() => setIsFiling(!isFiling)}
            className="px-4 py-2 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-[#F5C518]/20"
          >
            <Plus className="w-4 h-4" />
            <span>File New Ticket</span>
          </button>
        </div>
      </div>

      {/* File Ticket Drawer */}
      {isFiling && (
        <div className="p-5 rounded-2xl bg-[#141821] border border-[#F5C518]/40 space-y-4 animate-in slide-in-from-top-4">
          <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#F5C518]" />
              File Infrastructure & Facility Complaint
            </h3>
            <button onClick={() => setIsFiling(false)} className="text-xs text-[#9CA3AF] hover:text-white">
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">Issue Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Water leak under sink in Hostel Block C, Rm 204"
                className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
              />
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">Campus Building</label>
              <select
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
                className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
              >
                {CAMPUS_BUILDINGS.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Detailed Location (Room/Floor/Spot)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. 2nd Floor East Restroom or Lecture Hall B"
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
            />
          </div>

          <div className="text-xs">
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Detailed Description of Hazard or Issue</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe what is wrong, how severe it is, and whether it poses an immediate electrical/safety hazard..."
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl p-3 text-white focus:outline-none focus:border-[#F5C518] text-xs leading-relaxed"
            />
          </div>

          {/* Compulsory Image Evidence Upload */}
          <div className="text-xs space-y-1.5">
            <label className="block text-[#F5C518] font-bold flex items-center gap-1.5">
              <Camera className="w-4 h-4" />
              Upload Image Evidence / Photo Proof <span className="text-red-400 font-extrabold">* (Compulsory)</span>
            </label>
            
            <div className="p-4 rounded-xl bg-[#0B0D11] border-2 border-dashed border-[#2A2E35] hover:border-[#F5C518]/50 transition-colors relative flex flex-col items-center justify-center min-h-[120px]">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              {imageEvidence ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={imageEvidence}
                    alt="Evidence Preview"
                    className="w-32 h-24 object-cover rounded-lg border border-[#2A2E35]"
                  />
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Photo Evidence Attached
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <Upload className="w-6 h-6 text-[#9CA3AF]" />
                  <span className="text-xs font-semibold text-white">Click or Snap Photo Proof</span>
                  <span className="text-[10px] text-red-400">Photo evidence is required to file a ticket</span>
                </div>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {formError && (
            <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-xs text-red-300 flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35]">
            <div className="text-xs font-bold text-[#F5C518] flex items-center gap-1">
              <span>Cost: 100 Non-Withdrawable PTS</span>
              {user && (
                <span className="text-[11px] text-[#9CA3AF] font-normal">
                  (You have: {user.points} PTS)
                </span>
              )}
            </div>

            <button
              onClick={handleFileComplaint}
              disabled={isAnalyzingAi || !title || !description || !imageEvidence}
              className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-[#F5C518]/20 disabled:opacity-50"
            >
              {isAnalyzingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Categorizing & Dispatching...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Submit Ticket (-100 PTS)
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#141821] p-3 rounded-2xl border border-[#2A2E35]">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', 'Facilities', 'IT & Tech', 'Hostel Admin', 'Sanitation', 'Security'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#F5C518] text-[#0B0D11] font-bold'
                  : 'bg-[#0B0D11] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets..."
            className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
          />
        </div>
      </div>

      {/* Ticket Grid */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] hover:border-[#F5C518]/30 transition-all space-y-4"
          >
            {/* Header / Badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2E35] pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-xs text-[#F5C518]">{ticket.id}</span>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase ${getUrgencyBadge(ticket.urgency)}`}>
                  {ticket.urgency} Urgency
                </span>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold ${getStatusBadge(ticket.status)}`}>
                  {ticket.status}
                </span>
                <span className="text-[10px] bg-[#2A2E35] text-[#9CA3AF] px-2 py-0.5 rounded">
                  {ticket.category}
                </span>
              </div>

              <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5" />
                {ticket.reportedAt}
              </div>
            </div>

            {/* Ticket Content & Evidence */}
            <div className="flex flex-col md:flex-row items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white">{ticket.title}</h3>
                <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed">{ticket.description}</p>
                <div className="text-xs text-[#F5C518] mt-2 font-semibold flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {ticket.location}
                </div>
              </div>

              {ticket.imageEvidence && (
                <div className="shrink-0">
                  <div className="text-[10px] text-[#9CA3AF] mb-1 font-semibold flex items-center gap-1">
                    <Camera className="w-3 h-3 text-[#F5C518]" /> Photo Proof
                  </div>
                  <img
                    src={ticket.imageEvidence}
                    alt="Ticket Evidence"
                    className="w-32 h-24 object-cover rounded-xl border border-[#2A2E35] bg-[#0B0D11]"
                  />
                </div>
              )}
            </div>

            {/* AI Insights & Action Plan */}
            {ticket.aiSuggestedDepartment && (
              <div className="p-3.5 rounded-xl bg-[#0B0D11] border border-[#2A2E35] text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#F5C518] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Dispatch Info:
                  </span>
                  <span className="text-[11px] text-emerald-400 font-mono">
                    Est. Turnaround: {ticket.aiEstimatedTurnaround}
                  </span>
                </div>
                <div className="text-xs text-white font-semibold">
                  Assigned Department: <span className="text-[#9CA3AF] font-normal">{ticket.aiSuggestedDepartment}</span>
                </div>
                {ticket.aiActionPlan && (
                  <p className="text-[11px] text-[#9CA3AF] whitespace-pre-wrap font-mono leading-relaxed">
                    {ticket.aiActionPlan}
                  </p>
                )}
                {ticket.adminNotes && (
                  <div className="pt-2 border-t border-[#2A2E35] text-[11px] text-amber-300">
                    <span className="font-bold">Technician Note:</span> {ticket.adminNotes}
                  </div>
                )}
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => handleUpvote(ticket.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  ticket.hasUpvoted
                    ? 'bg-[#F5C518]/20 text-[#F5C518] border border-[#F5C518]/40'
                    : 'bg-[#0B0D11] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{ticket.upvotes} Upvotes</span>
              </button>

              {/* Maintenance Admin Actions */}
              {viewMode === 'admin' && (
                <div className="flex items-center gap-2">
                  <select
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(ticket.id, e.target.value as TicketStatus)}
                    className="bg-[#0B0D11] border border-[#2A2E35] text-xs text-white rounded-xl px-2.5 py-1 focus:outline-none focus:border-[#F5C518]"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Technician Dispatched">Technician Dispatched</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
