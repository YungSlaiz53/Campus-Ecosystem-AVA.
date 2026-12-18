import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  Database,
  FileText,
  Sparkles,
  BookOpen,
  MapPin,
  Calendar,
  ShieldAlert,
  Home,
  CheckCircle2,
  Cpu,
  Layers,
  ArrowRight,
  Download,
  Eye,
  Filter,
  RefreshCw,
  Info
} from 'lucide-react';
import { KnowledgeDocument, KnowledgeSearchResult, KnowledgeCategory } from '../types';
import { searchKnowledgeDocs, getAllKnowledgeDocs } from '../services/db';
import { synthesizeAiSearchAnswer } from '../services/aiService';

interface KnowledgeSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

const PRESET_QUERIES = [
  'Where is the Faculty of Engineering?',
  'Show me the student handbook.',
  'When does registration close?',
  'Where is Senate Building?',
  'Show Computer Science courses.',
  'What are the hostel regulations?',
  'Where is the ICT Centre?',
  'How do I apply for SIWES?'
];

const CATEGORIES: KnowledgeCategory[] = [
  'Student Handbook',
  'Academic Calendar',
  'Faculties',
  'Courses',
  'Campus Maps',
  'Hostel Information',
  'Emergency Contacts',
  'Academic PDFs',
  'Departments',
  'Regulations',
  'Notices',
  'FAQs',
  'Career Resources',
  'Campus Services',
  'Staff Directory'
];

export const KnowledgeSearchModal: React.FC<KnowledgeSearchModalProps> = ({
  isOpen,
  onClose,
  initialQuery = ''
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchResults, setSearchResults] = useState<KnowledgeSearchResult[]>([]);
  const [allDocs, setAllDocs] = useState<KnowledgeDocument[]>([]);
  const [aiSynthesizedAnswer, setAiSynthesizedAnswer] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadDocs();
      if (initialQuery) {
        setQuery(initialQuery);
        handleSearch(initialQuery);
      }
    }
  }, [isOpen, initialQuery]);

  const loadDocs = async () => {
    const docs = await getAllKnowledgeDocs();
    setAllDocs(docs);
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setAiSynthesizedAnswer(null);
      return;
    }

    setIsSearching(true);
    setAiSynthesizedAnswer(null);

    try {
      const results = await searchKnowledgeDocs(searchQuery);

      // Filter by category if selected
      const filteredResults = selectedCategory === 'All'
        ? results
        : results.filter(r => r.document.category === selectedCategory);

      setSearchResults(filteredResults);

      if (filteredResults.length > 0) {
        // Synthesize AI Answer
        const formatted = filteredResults.map(r => ({
          title: r.document.title,
          category: r.document.category,
          summary: r.document.summary,
          matchingExcerpt: r.matchingExcerpt
        }));

        const answer = await synthesizeAiSearchAnswer(searchQuery, formatted);
        setAiSynthesizedAnswer(answer);
      } else {
        setAiSynthesizedAnswer(`No offline knowledge base records matched "${searchQuery}".`);
      }
    } catch (e) {
      console.error('Knowledge search error:', e);
    } finally {
      setIsSearching(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#12161F] border border-[#2A3447] w-full max-w-4xl max-h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#2A3447] flex items-center justify-between bg-[#181E2A]">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#F5C518]/10 text-[#F5C518] rounded-xl border border-[#F5C518]/30">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-white">Universal ABU Knowledge Search</h2>
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Offline Ready</span>
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                AI-indexed repository containing handbooks, calendars, courses, maps & regulations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Category Filters */}
        <div className="p-5 border-b border-[#2A3447] bg-[#12161F] space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch(query);
            }}
            className="relative flex items-center"
          >
            <Search className="w-5 h-5 absolute left-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value) handleSearch('');
              }}
              placeholder="Ask anything about ABU (e.g., 'Where is Faculty of Engineering?' or 'Registration dates')..."
              className="w-full bg-[#181E2A] text-white placeholder-gray-500 pl-12 pr-32 py-3.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-sm"
              autoFocus
            />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute right-2.5 px-4 py-2 bg-[#F5C518] hover:bg-[#d9ae14] text-[#0B0D11] text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Search</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Prompts Pills */}
          <div>
            <div className="text-xs text-gray-400 mb-2 flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-[#F5C518]" />
              <span>Suggested Queries:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_QUERIES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(preset);
                    handleSearch(preset);
                  }}
                  className="px-2.5 py-1 bg-[#1A2232] hover:bg-[#2A3447] text-gray-300 hover:text-white text-xs rounded-lg border border-[#2A3447] transition-all text-left"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
            <span className="text-xs text-gray-400 font-medium flex items-center space-x-1 flex-shrink-0">
              <Filter className="w-3 h-3" />
              <span>Category:</span>
            </span>
            <button
              onClick={() => {
                setSelectedCategory('All');
                if (query) handleSearch(query);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#F5C518] text-[#0B0D11]'
                  : 'bg-[#181E2A] text-gray-400 hover:text-white border border-[#2A3447]'
              }`}
            >
              All ({allDocs.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = allDocs.filter(d => d.category === cat).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    if (query) handleSearch(query);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#F5C518] text-[#0B0D11]'
                      : 'bg-[#181E2A] text-gray-400 hover:text-white border border-[#2A3447]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* AI Answer Box */}
          {aiSynthesizedAnswer && (
            <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-[#F5C518]/30 rounded-xl p-4 text-sm text-gray-200 space-y-2">
              <div className="flex items-center justify-between border-b border-[#F5C518]/20 pb-2">
                <div className="flex items-center space-x-2 text-[#F5C518] font-semibold text-xs">
                  <Cpu className="w-4 h-4" />
                  <span>Gemma 4 AI Synthesized Answer (Offline Knowledge Engine)</span>
                </div>
                <span className="text-[10px] text-gray-400">100% Offline Local Inference</span>
              </div>
              <p className="leading-relaxed whitespace-pre-line text-white">{aiSynthesizedAnswer}</p>
            </div>
          )}

          {/* Search Results List */}
          {searchResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                <span>Matching Knowledge Documents ({searchResults.length})</span>
                <span>Sorted by AI Relevance</span>
              </h3>

              {searchResults.map((res, i) => (
                <div
                  key={res.document.id}
                  className="p-4 bg-[#181E2A] border border-[#2A3447] hover:border-[#F5C518]/50 rounded-xl transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#F5C518]/10 text-[#F5C518] rounded border border-[#F5C518]/20">
                          {res.document.category}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-mono text-gray-400 bg-gray-800 rounded">
                          {res.document.fileType}
                        </span>
                        <span className="text-xs text-gray-500">• {res.document.source}</span>
                      </div>
                      <h4 className="text-base font-bold text-white hover:text-[#F5C518] transition-colors cursor-pointer" onClick={() => setSelectedDoc(res.document)}>
                        {res.document.title}
                      </h4>
                    </div>
                    <button
                      onClick={() => setSelectedDoc(res.document)}
                      className="p-2 text-gray-400 hover:text-white bg-[#12161F] border border-[#2A3447] hover:border-[#F5C518] rounded-lg text-xs flex items-center space-x-1 flex-shrink-0 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Full</span>
                    </button>
                  </div>

                  {/* Excerpt */}
                  <div className="p-3 bg-[#12161F] rounded-lg border border-[#2A3447]/60 text-xs text-gray-300 font-sans italic leading-relaxed">
                    "{res.matchingExcerpt}"
                  </div>

                  {/* Summary & Key Terms */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2A3447]/40 text-xs text-gray-400">
                    <p className="text-xs text-gray-400 line-clamp-1">
                      <span className="text-[#F5C518] font-medium">Summary:</span> {res.document.summary}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {res.document.keyTerms.slice(0, 4).map((term, tIdx) => (
                        <span key={tIdx} className="px-1.5 py-0.5 bg-gray-800 text-gray-400 text-[10px] rounded">
                          #{term}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty Search State */}
          {!query && (
            <div className="p-8 text-center space-y-4 bg-[#181E2A]/50 border border-[#2A3447] rounded-xl">
              <div className="w-12 h-12 rounded-full bg-[#F5C518]/10 text-[#F5C518] flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Central ABU Offline Knowledge Base</h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto mt-1">
                  Access official Ahmadu Bello University handbooks, Senate academic calendars, faculty course guides, campus location maps, hostel codes, and emergency helplines directly offline.
                </p>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
                <div className="p-3 bg-[#12161F] rounded-lg border border-[#2A3447] text-left">
                  <div className="text-lg font-bold text-[#F5C518]">{allDocs.length}</div>
                  <div className="text-[10px] text-gray-400">Indexed Documents</div>
                </div>
                <div className="p-3 bg-[#12161F] rounded-lg border border-[#2A3447] text-left">
                  <div className="text-lg font-bold text-emerald-400">100%</div>
                  <div className="text-[10px] text-gray-400">Offline Availability</div>
                </div>
                <div className="p-3 bg-[#12161F] rounded-lg border border-[#2A3447] text-left">
                  <div className="text-lg font-bold text-sky-400">Gemma 4</div>
                  <div className="text-[10px] text-gray-400">Local AI Indexing</div>
                </div>
                <div className="p-3 bg-[#12161F] rounded-lg border border-[#2A3447] text-left">
                  <div className="text-lg font-bold text-purple-400">IndexedDB</div>
                  <div className="text-[10px] text-gray-400">Local Storage Engine</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-[#12161F] border border-[#2A3447] w-full max-w-3xl max-h-[85vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#2A3447] flex items-center justify-between bg-[#181E2A]">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 text-xs font-semibold bg-[#F5C518]/10 text-[#F5C518] rounded">
                    {selectedDoc.category}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-mono text-gray-400 bg-gray-800 rounded">
                    {selectedDoc.fileType}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1">{selectedDoc.title}</h3>
                <p className="text-xs text-gray-400">Source: {selectedDoc.source} • {selectedDoc.fileSize}</p>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="p-4 bg-[#181E2A] rounded-xl border border-[#2A3447] space-y-1">
                <h4 className="text-xs font-semibold text-[#F5C518] uppercase">AI Executive Summary</h4>
                <p className="text-sm text-gray-200">{selectedDoc.summary}</p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase">Document Content / Text Extract</h4>
                <pre className="p-4 bg-[#0B0D11] rounded-xl border border-[#2A3447] text-xs text-gray-300 font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {selectedDoc.content}
                </pre>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-[#2A3447]">
                <span>Indexed On: {new Date(selectedDoc.uploadedAt).toLocaleDateString()}</span>
                <span className="text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Stored Locally in Browser IndexedDB</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
