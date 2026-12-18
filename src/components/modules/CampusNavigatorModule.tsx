import React, { useState, useEffect } from 'react';
import {
  Map,
  MapPin,
  Search,
  Clock,
  Building2,
  Navigation,
  Compass,
  Footprints,
  Sparkles,
  Bot,
  Info,
  ChevronRight,
  ExternalLink,
  Bell,
  User,
  Send,
  CheckCircle2,
  X
} from 'lucide-react';
import { Building, NavigationRoute, UserProfile } from '../../types';
import { CAMPUS_BUILDINGS } from '../../data/mockData';
import { askAi } from '../../services/aiService';
import { recordUserActivity } from '../../services/db';

interface CampusNavigatorModuleProps {
  user?: UserProfile;
  onUserUpdate?: (u: UserProfile) => void;
}

export const CampusNavigatorModule: React.FC<CampusNavigatorModuleProps> = ({ user, onUserUpdate }) => {
  const [buildings, setBuildings] = useState<Building[]>(CAMPUS_BUILDINGS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(CAMPUS_BUILDINGS[0]);

  // Student Identity & Location Self-Finder
  const [studentRegNumber, setStudentRegNumber] = useState(user?.regNumber || 'U22CS1045');
  const [myLocationBuilding, setMyLocationBuilding] = useState(CAMPUS_BUILDINGS[0].name);
  const [isLocationPinned, setIsLocationPinned] = useState(false);

  // Meet-Up Request State
  const [targetRegNumber, setTargetRegNumber] = useState('U22CS1012');
  const [meetupBuilding, setMeetupBuilding] = useState(CAMPUS_BUILDINGS[2].name);
  const [meetupMessage, setMeetupMessage] = useState('Hey! Let\'s meet up for study group discussion.');
  const [activeNotification, setActiveNotification] = useState<{
    fromReg: string;
    fromName: string;
    location: string;
    message: string;
    timestamp: string;
  } | null>(null);

  const handleSelectBuilding = async (bld: Building) => {
    setSelectedBuilding(bld);
    if (user && onUserUpdate) {
      const updated = await recordUserActivity(
        user.id,
        'Explored Campus Location',
        `Viewed details & directions for ${bld.name} (${bld.code})`,
        {
          buildingsVisitedCount: (user.buildingsVisitedCount || 0) + 1,
          mapInteractionsCount: (user.mapInteractionsCount || 0) + 1
        },
        5,
        10
      );
      if (updated) onUserUpdate(updated);
    }
  };

  // Route Directions
  const [routeOrigin, setRouteOrigin] = useState<string>(CAMPUS_BUILDINGS[3].name); // Hostel
  const [routeDestination, setRouteDestination] = useState<string>(CAMPUS_BUILDINGS[0].name); // Science
  const [calculatedRoute, setCalculatedRoute] = useState<NavigationRoute | null>(null);

  // AI Navigator Assistant Query
  const [aiNavQuery, setAiNavQuery] = useState('');
  const [aiNavResponse, setAiNavResponse] = useState<string | null>(null);
  const [isAiNavLoading, setIsAiNavLoading] = useState(false);

  // Leaflet initialization safeguard
  const [leafletMapReady, setLeafletMapReady] = useState(false);

  useEffect(() => {
    // Calculate initial route
    handleCalculateRoute();
  }, []);

  const handleCalculateRoute = async () => {
    const fromBld = buildings.find(b => b.name === routeOrigin) || buildings[3];
    const toBld = buildings.find(b => b.name === routeDestination) || buildings[0];

    const distMeters = Math.floor(250 + Math.random() * 450);
    const mins = Math.ceil(distMeters / 70); // avg 70m/min walking speed

    setCalculatedRoute({
      from: fromBld.name,
      to: toBld.name,
      distanceMeters: distMeters,
      walkingMinutes: mins,
      steps: [
        `Exit ${fromBld.name} through main entrance quadrangle.`,
        `Head north along Central Campus Canopy Path past the Library Fountain.`,
        `Turn right at Student Union Pavilion walkway.`,
        `Arrive at ${toBld.name} main reception.`
      ]
    });

    if (user && onUserUpdate) {
      const updated = await recordUserActivity(
        user.id,
        'Calculated Navigation Route',
        `Generated directions from ${fromBld.name} to ${toBld.name}`,
        {
          directionsRequestedCount: (user.directionsRequestedCount || 0) + 1,
          mapInteractionsCount: (user.mapInteractionsCount || 0) + 1
        },
        5,
        10
      );
      if (updated) onUserUpdate(updated);
    }
  };

  const handleAskAiNavigator = async () => {
    if (!aiNavQuery.trim()) return;
    setIsAiNavLoading(true);

    const prompt = `Student asks campus navigation question: "${aiNavQuery}"
Available Campus Buildings:
${buildings.map(b => `- ${b.name} (${b.category}): ${b.openingHours}. Facilities: ${b.facilities.join(', ')}. Departments: ${b.departments.join(', ')}`).join('\n')}

Provide a direct, helpful 2-sentence guide naming the exact building and why it fits.`;

    const res = await askAi(prompt, "You are Gemma 4, an interactive university campus guide.", false);
    setIsAiNavLoading(false);
    setAiNavResponse(res.text);
  };

  const filteredBuildings = buildings.filter(b => {
    const matchesCat = selectedCategory === 'All' || b.category === selectedCategory;
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.departments.some(d => d.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const getOccupancyBadge = (status: Building['occupancyStatus']) => {
    switch (status) {
      case 'Low': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Moderate': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Busy': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Full': return 'bg-red-500/20 text-red-400 border-red-500/30';
    }
  };

  return (
    <div id="campus-navigator-module" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-white">
      {/* Notification Popup Modal for Meet-up Request */}
      {activeNotification && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-full p-4 rounded-2xl bg-[#141821] border-2 border-[#F5C518] shadow-2xl animate-in slide-in-from-top-6 space-y-3">
          <div className="flex items-center justify-between border-b border-[#2A2E35] pb-2">
            <div className="flex items-center gap-2 text-[#F5C518] font-bold text-xs">
              <Bell className="w-4 h-4 animate-bounce" />
              <span>Campus Meet-up Alert</span>
            </div>
            <button onClick={() => setActiveNotification(null)} className="text-[#9CA3AF] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs space-y-1.5">
            <div className="text-white font-bold">
              Student <span className="text-[#F5C518] font-mono">{activeNotification.fromReg}</span> ({activeNotification.fromName})
            </div>
            <p className="text-[#9CA3AF]">Requested to meet you at <strong className="text-white">{activeNotification.location}</strong></p>
            <div className="p-2.5 rounded-xl bg-[#0B0D11] border border-[#2A2E35] text-xs text-blue-300 italic">
              "{activeNotification.message}"
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => {
                alert(`Accepted meet-up request at ${activeNotification.location}! Walking directions loaded.`);
                setRouteDestination(activeNotification.location);
                setActiveNotification(null);
                handleCalculateRoute();
              }}
              className="flex-1 py-2 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accept & Route</span>
            </button>
            <button
              onClick={() => setActiveNotification(null)}
              className="px-3 py-2 rounded-xl bg-[#2A2E35] text-[#9CA3AF] hover:text-white text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Student Self-Locator & Meet-Up Notification Generator Bar */}
      <div className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-4">
        <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#F5C518]" />
            <h3 className="text-sm font-bold text-white">Student Self-Locator & Campus Meet-up</h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Reg Number Identity Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* My Identity & Current Location Pin */}
          <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] space-y-3">
            <h4 className="text-xs font-bold text-[#F5C518] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Pin My Current Location
            </h4>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">My Registration Number</label>
              <input
                type="text"
                value={studentRegNumber}
                onChange={(e) => setStudentRegNumber(e.target.value)}
                placeholder="e.g. U22CS1045"
                className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-[#F5C518]"
              />
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">My Current Campus Location</label>
              <select
                value={myLocationBuilding}
                onChange={(e) => setMyLocationBuilding(e.target.value)}
                className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white font-semibold focus:outline-none"
              >
                {buildings.map(b => (
                  <option key={b.id} value={b.name}>[{b.category}] {b.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setIsLocationPinned(true);
                setRouteOrigin(myLocationBuilding);
                alert(`Location pinned! Student ${studentRegNumber} is now broadcasted at ${myLocationBuilding}.`);
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isLocationPinned ? '✓ Location Pinned on Campus Map' : 'Pin My Location on Map'}</span>
            </button>
          </div>

          {/* Send Meet-Up Notification Popup Request */}
          <div className="p-4 rounded-xl bg-[#0B0D11] border border-blue-500/30 space-y-3">
            <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5" /> Send Meet-up Notification Popup
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#9CA3AF] mb-1 font-semibold">Target Student Reg No</label>
                <input
                  type="text"
                  value={targetRegNumber}
                  onChange={(e) => setTargetRegNumber(e.target.value)}
                  placeholder="e.g. U22CS1012"
                  className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#9CA3AF] mb-1 font-semibold">Meet-up Facility</label>
                <select
                  value={meetupBuilding}
                  onChange={(e) => setMeetupBuilding(e.target.value)}
                  className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white font-semibold focus:outline-none"
                >
                  {buildings.map(b => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">Meet-Up Message</label>
              <input
                type="text"
                value={meetupMessage}
                onChange={(e) => setMeetupMessage(e.target.value)}
                placeholder="e.g. Meet me for study group"
                className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>

            <button
              onClick={() => {
                setActiveNotification({
                  fromReg: studentRegNumber,
                  fromName: user?.name || 'Alex Vance',
                  location: meetupBuilding,
                  message: meetupMessage,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                });
              }}
              className="w-full py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Trigger Meet-up Popup Notification</span>
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#141821] border border-[#2A2E35]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <Map className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">Campus AI Navigator</h2>
              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">
                Interactive Map & Routes
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">
              Explore campus buildings, live room occupancy, department lookup, and walking directions.
            </p>
          </div>
        </div>
      </div>

      {/* AI Campus Guide Search Bar */}
      <div className="p-4 rounded-2xl bg-[#141821] border border-blue-500/30 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#F5C518]">
          <Bot className="w-4 h-4" />
          <span>Ask Gemma 4 Campus Navigator</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={aiNavQuery}
            onChange={(e) => setAiNavQuery(e.target.value)}
            placeholder="e.g., Where is the quietest study room open after 8 PM near the food court?"
            className="flex-1 bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleAskAiNavigator}
            disabled={isAiNavLoading || !aiNavQuery}
            className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isAiNavLoading ? 'Searching...' : 'Find Location'}
          </button>
        </div>

        {aiNavResponse && (
          <div className="p-3 rounded-xl bg-[#0B0D11] border border-blue-500/30 text-xs text-blue-300 leading-relaxed">
            {aiNavResponse}
          </div>
        )}
      </div>

      {/* Main Grid: Walking Route Directions + Building Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Walking Route Directions & ABU Facility Explorer (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Footprints className="w-4 h-4 text-[#F5C518]" />
                ABU Zaria Walking Route Directions
              </h3>
              <span className="text-[11px] font-mono text-[#F5C518] font-bold">
                ABU Samaru & Kongo Campus Facilities ({buildings.length})
              </span>
            </div>

            {/* Walking Directions Route Planner */}
            <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#9CA3AF] mb-1 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Origin Facility (Hostel / Dept)
                  </label>
                  <select
                    value={routeOrigin}
                    onChange={(e) => setRouteOrigin(e.target.value)}
                    className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    {buildings.map(b => (
                      <option key={b.id} value={b.name}>[{b.category}] {b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#9CA3AF] mb-1 font-semibold flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-blue-400" /> Destination Facility
                  </label>
                  <select
                    value={routeDestination}
                    onChange={(e) => setRouteDestination(e.target.value)}
                    className="w-full bg-[#141821] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    {buildings.map(b => (
                      <option key={b.id} value={b.name}>[{b.category}] {b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleCalculateRoute}
                className="w-full py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20"
              >
                <Navigation className="w-4 h-4" />
                Calculate ABU Campus Walking Directions
              </button>

              {calculatedRoute && (
                <div className="p-4 rounded-xl bg-[#141821] border border-blue-500/30 text-xs space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-blue-300 font-bold border-b border-[#2A2E35] pb-2">
                    <span className="text-sm text-white">{calculatedRoute.from} ➔ {calculatedRoute.to}</span>
                    <span className="font-mono text-emerald-400 text-xs">
                      {calculatedRoute.walkingMinutes} min walk ({calculatedRoute.distanceMeters} meters)
                    </span>
                  </div>
                  <div className="space-y-2 text-[#9CA3AF] text-xs">
                    {calculatedRoute.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <span className="font-bold text-[#F5C518] bg-[#0B0D11] border border-[#2A2E35] w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed text-white">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Facility Grid Selectors */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">
                All ABU Hostels, Departments & Libraries Directory
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                {filteredBuildings.map((bld) => {
                  const isSelected = selectedBuilding?.id === bld.id;
                  return (
                    <div
                      key={bld.id}
                      onClick={() => handleSelectBuilding(bld)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#0B0D11] border-[#F5C518] shadow-md shadow-[#F5C518]/10'
                          : 'bg-[#0B0D11]/60 border-[#2A2E35] hover:bg-[#0B0D11]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] bg-[#F5C518]/20 text-[#F5C518] font-mono px-1.5 py-0.2 rounded font-bold">
                          {bld.code}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-full border ${getOccupancyBadge(bld.occupancyStatus)}`}>
                          {bld.category}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white line-clamp-1">{bld.name}</div>
                      <div className="text-[10px] text-[#9CA3AF] line-clamp-1 mt-0.5">
                        {bld.departments.join(', ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Building Detail & Directory Sidebar (1 Col) */}
        <div className="space-y-4">
          {/* Selected Building Details */}
          {selectedBuilding && (
            <div className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-4 animate-in fade-in">
              {selectedBuilding.image && (
                <img
                  src={selectedBuilding.image}
                  alt={selectedBuilding.name}
                  className="w-full h-36 rounded-xl object-cover border border-[#2A2E35]"
                />
              )}

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-[#F5C518]/15 text-[#F5C518] px-2 py-0.5 rounded font-bold uppercase">
                    {selectedBuilding.category}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getOccupancyBadge(selectedBuilding.occupancyStatus)}`}>
                    Occupancy: {selectedBuilding.occupancyStatus}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1.5">{selectedBuilding.name}</h3>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">{selectedBuilding.description}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#0B0D11] border border-[#2A2E35] text-xs space-y-2">
                <div className="flex items-center gap-2 text-[#F5C518]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">{selectedBuilding.openingHours}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#9CA3AF] mb-2 uppercase tracking-wider">Departments Inside</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedBuilding.departments.map((dept, i) => (
                    <span key={i} className="text-[11px] bg-[#0B0D11] text-white px-2.5 py-1 rounded-lg border border-[#2A2E35]">
                      {dept}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#9CA3AF] mb-2 uppercase tracking-wider">Facilities</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedBuilding.facilities.map((fac, i) => (
                    <span key={i} className="text-[11px] bg-[#2A2E35] text-[#F5C518] px-2.5 py-1 rounded-lg">
                      • {fac}
                    </span>
                  ))}
                </div>
              </div>

              {/* Redirection link to open Google Maps */}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedBuilding.name}, Ahmadu Bello University, Zaria, Nigeria`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-[#F5C518] font-bold text-xs flex items-center justify-center gap-2 transition-all border border-[#F5C518]/30 shadow-md"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Location in Google Maps</span>
              </a>
            </div>
          )}

          {/* Directory Filter */}
          <div className="p-4 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-3">
            <h4 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Directory Filter</h4>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {['All', 'Lecture', 'Library', 'Hostel', 'Food', 'Recreation'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#F5C518] text-[#0B0D11] font-bold'
                      : 'bg-[#0B0D11] text-[#9CA3AF] hover:text-white border border-[#2A2E35]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
