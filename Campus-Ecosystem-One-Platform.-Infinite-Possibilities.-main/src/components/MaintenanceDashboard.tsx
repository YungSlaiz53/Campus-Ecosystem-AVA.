import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Search,
  Filter,
  AlertTriangle,
  Clock,
  CheckCircle2,
  UserCheck,
  Building2,
  FileText,
  LogOut,
  RefreshCw,
  Send
} from 'lucide-react';
import { ComplaintTicket, UserProfile, ComplaintUrgency, TicketStatus } from '../types';
import { getAllComplaints, updateComplaintStatus, addSystemLog } from '../services/db';

interface MaintenanceDashboardProps {
  currentStaff: UserProfile;
  onLogout: () => void;
}

export const MaintenanceDashboard: React.FC<MaintenanceDashboardProps> = ({
  currentStaff,
  onLogout
}) => {
  const [complaints, setComplaints] = useState<ComplaintTicket[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(false);

  // Active Ticket Editor Drawer
  const [editingTicket, setEditingTicket] = useState<ComplaintTicket | null>(null);
  const [newStatus, setNewStatus] = useState<TicketStatus>('Submitted');
  const [officerName, setOfficerName] = useState('');
  const [staffNotes, setStaffNotes] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    setIsLoading(true);
    try {
      const list = await getAllComplaints();
      setComplaints(list);
    } catch (e) {
      console.error('Failed to load maintenance complaints:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenTicket = (ticket: ComplaintTicket) => {
    setEditingTicket(ticket);
    setNewStatus(ticket.status);
    setOfficerName(ticket.aiSuggestedDepartment || 'Estate Works Dept');
    setStaffNotes(ticket.adminNotes || '');
  };

  const handleSaveTicketUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    const formattedNotes = `[Officer: ${officerName}] ${staffNotes}`;
    await updateComplaintStatus(editingTicket.id, newStatus, formattedNotes);
    await addSystemLog(
      'MAINTENANCE_UPDATE',
      `Ticket #${editingTicket.id} updated to ${newStatus} by ${currentStaff.name}`
    );

    setUpdateSuccess(true);
    setTimeout(() => {
      setUpdateSuccess(false);
      setEditingTicket(null);
      loadComplaints();
    }, 1000);
  };

  // Filter logic
  const filteredComplaints = complaints.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.title.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);

    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesUrgency = selectedUrgency === 'All' || c.urgency === selectedUrgency;
    const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesUrgency && matchesStatus;
  });

  // Metrics
  const totalCount = complaints.length;
  const criticalCount = complaints.filter((c) => c.urgency === 'Critical').length;
  const pendingCount = complaints.filter((c) => c.status === 'Submitted' || c.status === 'Under Review').length;
  const inProgressCount = complaints.filter((c) => c.status === 'Technician Dispatched').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div id="maintenance-dashboard-view" className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto text-white">
      {/* Top Header Banner */}
      <div className="p-8 rounded-[24px] bg-gradient-to-r from-amber-950 via-[#141821] to-[#0B0D11] border border-amber-500/30 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold uppercase rounded-full border border-amber-500/40 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                CAMPUS PULSE MAINTENANCE PORTAL
              </span>
              <span className="text-xs text-[#9CA3AF] font-mono">campus-ecosystem.abu</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Estate & Facilities Command
            </h1>
            <p className="text-xs md:text-sm text-[#9CA3AF]">
              Logged in as <strong className="text-white">{currentStaff.name}</strong> ({currentStaff.regNumber}). Dispatch technicians & update hostel ticket statuses.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadComplaints}
              className="px-4 py-2.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-xs font-bold text-white transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Tickets</span>
            </button>

            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Portal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-5 rounded-[20px] bg-[#141821] border border-[#2A2E35]">
          <div className="text-xs text-[#9CA3AF] font-bold">Total Complaints</div>
          <div className="text-2xl font-black font-mono text-white mt-1">{totalCount}</div>
        </div>

        <div className="p-5 rounded-[20px] bg-[#141821] border border-red-500/30">
          <div className="text-xs text-red-400 font-bold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Critical Urgency
          </div>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">{criticalCount}</div>
        </div>

        <div className="p-5 rounded-[20px] bg-[#141821] border border-amber-500/30">
          <div className="text-xs text-amber-300 font-bold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Pending Review
          </div>
          <div className="text-2xl font-black font-mono text-amber-300 mt-1">{pendingCount}</div>
        </div>

        <div className="p-5 rounded-[20px] bg-[#141821] border border-blue-500/30">
          <div className="text-xs text-blue-400 font-bold flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            Dispatched
          </div>
          <div className="text-2xl font-black font-mono text-blue-400 mt-1">{inProgressCount}</div>
        </div>

        <div className="p-5 rounded-[20px] bg-[#141821] border border-emerald-500/30">
          <div className="text-xs text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Resolved
          </div>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{resolvedCount}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-5 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by Title, Location or Building..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#0B0D11] border border-[#2A2E35] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="All">All Categories</option>
              <option value="Facilities">Facilities</option>
              <option value="IT & Tech">IT & Tech</option>
              <option value="Hostel Admin">Hostel Admin</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Security">Security</option>
            </select>

            {/* Urgency Filter */}
            <select
              value={selectedUrgency}
              onChange={(e) => setSelectedUrgency(e.target.value)}
              className="bg-[#0B0D11] border border-[#2A2E35] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="All">All Urgencies</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-[#0B0D11] border border-[#2A2E35] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Technician Dispatched">Technician Dispatched</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List Table */}
      <div className="rounded-[24px] bg-[#141821] border border-[#2A2E35] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#9CA3AF]">
            <thead className="bg-[#0B0D11] text-[#9CA3AF] uppercase font-mono border-b border-[#2A2E35]">
              <tr>
                <th className="px-5 py-3.5">Issue Title</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Urgency</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Current Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2E35]">
              {filteredComplaints.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-[#1C2230]/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-bold text-white text-sm">{ticket.title}</div>
                    <div className="text-[10px] text-[#9CA3AF] mt-0.5">Reported by: {ticket.reportedBy}</div>
                  </td>

                  <td className="px-5 py-4 font-mono text-white">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#F5C518]" />
                      <span>{ticket.location}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      ticket.urgency === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse' :
                      ticket.urgency === 'High' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      ticket.urgency === 'Medium' ? 'bg-blue-500/20 text-blue-300' :
                      'bg-[#2A2E35] text-[#9CA3AF]'
                    }`}>
                      {ticket.urgency}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-mono text-white">
                    {ticket.category}
                  </td>

                  <td className="px-5 py-4 font-mono">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ticket.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      ticket.status === 'Technician Dispatched' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                      'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {ticket.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => handleOpenTicket(ticket)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs transition-colors border border-amber-500/30"
                    >
                      Update Ticket
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Edit Drawer / Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#141821] border border-[#2A2E35] rounded-[24px] p-6 space-y-5 text-white relative">
            <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Manage Ticket #{editingTicket.id}</h3>
                <p className="text-xs text-[#9CA3AF]">{editingTicket.title}</p>
              </div>
              <button onClick={() => setEditingTicket(null)} className="text-[#9CA3AF] hover:text-white">✕</button>
            </div>

            {updateSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Ticket updated successfully!</span>
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] space-y-2 text-xs">
              <div><strong className="text-[#9CA3AF]">Location:</strong> {editingTicket.location}</div>
              <div><strong className="text-[#9CA3AF]">Description:</strong> {editingTicket.description}</div>
            </div>

            <form onSubmit={handleSaveTicketUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Update Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as TicketStatus)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Submitted">Submitted (Pending)</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Technician Dispatched">Technician Dispatched</option>
                  <option value="Resolved">Resolved & Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Assigned Maintenance Unit / Officer</label>
                <input
                  type="text"
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">Staff / Work Notes</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Electrician dispatched to Daniel Hostel Block C room 104..."
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTicket(null)}
                  className="px-4 py-2 rounded-xl bg-[#2A2E35] text-xs font-bold text-white hover:bg-[#343A42]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#0B0D11] font-bold text-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Save Status</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
