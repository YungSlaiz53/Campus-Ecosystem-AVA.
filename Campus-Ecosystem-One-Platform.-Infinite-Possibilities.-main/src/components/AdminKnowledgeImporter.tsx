import React, { useState, useEffect } from 'react';
import {
  Upload,
  Database,
  FileText,
  Sparkles,
  CheckCircle2,
  Trash2,
  Edit2,
  RefreshCw,
  Search,
  Plus,
  Layers,
  HardDrive,
  Download,
  AlertCircle,
  File,
  FileSpreadsheet,
  Image,
  Globe,
  Settings,
  X,
  BookOpen
} from 'lucide-react';
import { KnowledgeDocument, KnowledgeCategory } from '../types';
import {
  getAllKnowledgeDocs,
  saveKnowledgeDoc,
  deleteKnowledgeDoc,
  resetKnowledgeBaseToPreset,
  addSystemLog
} from '../services/db';
import { processDocumentWithAi } from '../services/aiService';

const CATEGORIES: KnowledgeCategory[] = [
  'Academic PDFs',
  'Student Handbook',
  'Academic Calendar',
  'Campus Maps',
  'Buildings',
  'Faculties',
  'Departments',
  'Courses',
  'Regulations',
  'Notices',
  'FAQs',
  'Hostel Information',
  'Career Resources',
  'Emergency Contacts',
  'Campus Services',
  'Staff Directory'
];

export const AdminKnowledgeImporter: React.FC = () => {
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Upload Form State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<KnowledgeCategory>('Academic PDFs');
  const [docFileType, setDocFileType] = useState<'PDF' | 'DOCX' | 'XLSX' | 'CSV' | 'JSON' | 'IMAGE' | 'TEXT'>('PDF');
  const [docSource, setDocSource] = useState('ABU Directorate / Admin Upload');
  const [docContent, setDocContent] = useState('');

  // Editing State
  const [editingDoc, setEditingDoc] = useState<KnowledgeDocument | null>(null);

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    const data = await getAllKnowledgeDocs();
    setDocs(data);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    const extension = file.name.split('.').pop()?.toUpperCase() || '';

    if (extension === 'PDF') setDocFileType('PDF');
    else if (['DOC', 'DOCX'].includes(extension)) setDocFileType('DOCX');
    else if (['XLS', 'XLSX'].includes(extension)) setDocFileType('XLSX');
    else if (extension === 'CSV') setDocFileType('CSV');
    else if (extension === 'JSON') setDocFileType('JSON');
    else if (['PNG', 'JPG', 'JPEG', 'WEBP'].includes(extension)) setDocFileType('IMAGE');
    else setDocFileType('TEXT');

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string || '';
      setDocContent(text);
    };
    reader.readAsText(file);
  };

  const handleImportDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) {
      setStatusMessage('Please provide a title and document content.');
      return;
    }

    setIsProcessing(true);
    setStatusMessage('Gemma 4 AI is reading, summarizing, and indexing document...');

    try {
      // Process with local Gemma 4 AI engine
      const aiResult = await processDocumentWithAi(docTitle, docContent, docFileType);

      const newDoc: KnowledgeDocument = {
        id: editingDoc ? editingDoc.id : `abu-doc-${Date.now()}`,
        title: docTitle.trim(),
        category: docCategory,
        fileType: docFileType,
        content: docContent.trim(),
        summary: aiResult.summary,
        keyTerms: aiResult.keyTerms,
        source: docSource.trim() || 'Admin Knowledge Importer',
        fileSize: `${(docContent.length / 1024).toFixed(1)} KB`,
        uploadedAt: editingDoc ? editingDoc.uploadedAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        indexingStatus: 'Indexed'
      };

      await saveKnowledgeDoc(newDoc);
      await addSystemLog(
        editingDoc ? 'KNOWLEDGE_DOC_UPDATED' : 'KNOWLEDGE_DOC_IMPORTED',
        `Imported knowledge document: ${newDoc.title} (${newDoc.category})`
      );

      setStatusMessage(`Successfully indexed "${newDoc.title}" into local offline repository.`);
      setShowUploadModal(false);
      resetForm();
      await loadDocs();
    } catch (err) {
      console.error('Import error:', err);
      setStatusMessage('Error indexing document with Gemma 4.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}" from the local knowledge base?`)) {
      await deleteKnowledgeDoc(id);
      await addSystemLog('KNOWLEDGE_DOC_DELETED', `Deleted knowledge document: ${title}`);
      await loadDocs();
      setStatusMessage(`Deleted "${title}" from repository.`);
    }
  };

  const handleReindexDoc = async (doc: KnowledgeDocument) => {
    setIsProcessing(true);
    setStatusMessage(`Re-indexing "${doc.title}" with Gemma 4 AI...`);

    try {
      const aiResult = await processDocumentWithAi(doc.title, doc.content, doc.fileType);
      const updatedDoc: KnowledgeDocument = {
        ...doc,
        summary: aiResult.summary,
        keyTerms: aiResult.keyTerms,
        category: aiResult.category || doc.category,
        updatedAt: new Date().toISOString(),
        indexingStatus: 'Indexed'
      };

      await saveKnowledgeDoc(updatedDoc);
      await addSystemLog('KNOWLEDGE_DOC_REINDEXED', `Re-indexed document: ${doc.title}`);
      await loadDocs();
      setStatusMessage(`Successfully re-indexed "${doc.title}".`);
    } catch (err) {
      console.error('Re-index error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSyncPublicABUSources = async () => {
    setIsProcessing(true);
    setStatusMessage('Synchronizing with public ABU online directories & resetting preset knowledge datasets...');

    try {
      await resetKnowledgeBaseToPreset();
      await addSystemLog('KNOWLEDGE_BASE_SYNCED', 'Reset knowledge base to fresh official ABU preset bundle.');
      await loadDocs();
      setStatusMessage('Knowledge Base successfully synchronized and indexed offline!');
    } catch (err) {
      console.error('Sync error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setDocTitle('');
    setDocCategory('Academic PDFs');
    setDocFileType('PDF');
    setDocSource('ABU Directorate / Admin Upload');
    setDocContent('');
    setEditingDoc(null);
  };

  const openEditModal = (doc: KnowledgeDocument) => {
    setEditingDoc(doc);
    setDocTitle(doc.title);
    setDocCategory(doc.category);
    setDocFileType(doc.fileType);
    setDocSource(doc.source);
    setDocContent(doc.content);
    setShowUploadModal(true);
  };

  // Filtered documents
  const filteredDocs = docs.filter((d) => {
    const matchesCategory = selectedCategoryFilter === 'All' || d.category === selectedCategoryFilter;
    const matchesSearch =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.source.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate storage usage
  const totalStorageKb = docs.reduce((acc, d) => acc + d.content.length / 1024, 0);

  return (
    <div className="p-6 space-y-6 bg-[#0B0D11] min-h-screen text-white">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-[#12161F] border border-[#2A3447] rounded-2xl gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#F5C518]/10 text-[#F5C518] rounded-xl border border-[#F5C518]/30">
            <Database className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">ABU Knowledge Base Importer</h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Local Gemma 4 AI</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Import, index, and maintain the central offline knowledge base for Ahmadu Bello University.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleSyncPublicABUSources}
            disabled={isProcessing}
            className="px-4 py-2.5 bg-[#181E2A] hover:bg-[#2A3447] text-gray-200 border border-[#2A3447] rounded-xl text-xs font-semibold transition-all flex items-center space-x-2"
          >
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Sync Public ABU Sets</span>
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowUploadModal(true);
            }}
            className="px-4 py-2.5 bg-[#F5C518] hover:bg-[#d9ae14] text-[#0B0D11] rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shadow-lg shadow-[#F5C518]/10"
          >
            <Plus className="w-4 h-4" />
            <span>Import Document</span>
          </button>
        </div>
      </div>

      {/* Notifications / Alerts */}
      {statusMessage && (
        <div className="p-4 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-[#F5C518]/30 rounded-xl flex items-center justify-between text-xs text-[#F5C518]">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 flex-shrink-0 animate-spin" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#12161F] border border-[#2A3447] rounded-xl">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Indexed Documents</span>
            <FileText className="w-4 h-4 text-[#F5C518]" />
          </div>
          <div className="text-2xl font-bold text-white">{docs.length}</div>
          <div className="text-[11px] text-gray-500 mt-1">Available completely offline</div>
        </div>

        <div className="p-5 bg-[#12161F] border border-[#2A3447] rounded-xl">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Knowledge Categories</span>
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">{CATEGORIES.length}</div>
          <div className="text-[11px] text-gray-500 mt-1">Structured taxonomy</div>
        </div>

        <div className="p-5 bg-[#12161F] border border-[#2A3447] rounded-xl">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Local Storage Size</span>
            <HardDrive className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white">{totalStorageKb.toFixed(1)} KB</div>
          <div className="text-[11px] text-gray-500 mt-1">Stored in IndexedDB</div>
        </div>

        <div className="p-5 bg-[#12161F] border border-[#2A3447] rounded-xl">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">AI Index Engine</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400">Gemma 4 Local</div>
          <div className="text-[11px] text-gray-500 mt-1">Automatic indexing on import</div>
        </div>
      </div>

      {/* Main Content Area: Search + Category Filter + Documents Table */}
      <div className="p-6 bg-[#12161F] border border-[#2A3447] rounded-2xl space-y-5">
        {/* Search & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2A3447] pb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search knowledge documents by title, source, or keywords..."
              className="w-full bg-[#181E2A] text-white placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full">
            <span className="text-xs text-gray-400 font-medium whitespace-nowrap">Filter:</span>
            <button
              onClick={() => setSelectedCategoryFilter('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategoryFilter === 'All'
                  ? 'bg-[#F5C518] text-[#0B0D11]'
                  : 'bg-[#181E2A] text-gray-400 hover:text-white border border-[#2A3447]'
              }`}
            >
              All ({docs.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = docs.filter((d) => d.category === cat).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategoryFilter === cat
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

        {/* Documents List */}
        <div className="space-y-3">
          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center text-gray-400 bg-[#181E2A]/50 border border-[#2A3447] rounded-xl space-y-2">
              <BookOpen className="w-8 h-8 text-gray-500 mx-auto" />
              <p className="text-sm font-semibold">No knowledge documents found.</p>
              <p className="text-xs text-gray-500">Try adjusting your search query or click "Import Document".</p>
            </div>
          ) : (
            filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 bg-[#181E2A] border border-[#2A3447] hover:border-[#F5C518]/40 rounded-xl transition-all space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#F5C518]/10 text-[#F5C518] rounded border border-[#F5C518]/20">
                        {doc.category}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono text-gray-300 bg-gray-800 rounded">
                        {doc.fileType}
                      </span>
                      <span className="text-xs text-gray-400">• Source: {doc.source}</span>
                      {doc.isPreset && (
                        <span className="px-2 py-0.5 text-[10px] bg-sky-500/10 text-sky-400 rounded border border-sky-500/20">
                          Official ABU Preset
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white">{doc.title}</h3>
                  </div>

                  <div className="flex items-center space-x-2 self-end md:self-auto">
                    <button
                      onClick={() => handleReindexDoc(doc)}
                      disabled={isProcessing}
                      title="Re-index document with Gemma 4"
                      className="p-2 text-gray-400 hover:text-white bg-[#12161F] border border-[#2A3447] hover:border-[#F5C518] rounded-lg text-xs flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Re-index</span>
                    </button>
                    <button
                      onClick={() => openEditModal(doc)}
                      title="Edit Document"
                      className="p-2 text-gray-400 hover:text-white bg-[#12161F] border border-[#2A3447] hover:border-[#F5C518] rounded-lg text-xs"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id, doc.title)}
                      title="Delete Document"
                      className="p-2 text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:border-rose-500 rounded-lg text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <p className="text-xs text-gray-300 bg-[#12161F] p-3 rounded-lg border border-[#2A3447]/60 leading-relaxed">
                  <span className="text-[#F5C518] font-semibold">AI Summary:</span> {doc.summary}
                </p>

                {/* Footer Info & Key Terms */}
                <div className="flex flex-wrap items-center justify-between text-[11px] text-gray-400 pt-1">
                  <div className="flex items-center space-x-3">
                    <span>Size: {doc.fileSize}</span>
                    <span>Updated: {new Date(doc.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {doc.keyTerms.map((term, tIdx) => (
                      <span key={tIdx} className="px-1.5 py-0.5 bg-gray-800 text-gray-400 rounded text-[10px]">
                        #{term}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upload & Edit Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#12161F] border border-[#2A3447] w-full max-w-2xl rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#2A3447] flex items-center justify-between bg-[#181E2A]">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#F5C518]/10 text-[#F5C518] rounded-lg border border-[#F5C518]/30">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingDoc ? 'Edit Knowledge Document' : 'Import New Knowledge Document'}
                  </h3>
                  <p className="text-xs text-gray-400">Document will be indexed using Gemma 4 AI for offline retrieval</p>
                </div>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleImportDocument} className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
              {/* File Select Trigger */}
              <div className="p-4 border-2 border-dashed border-[#2A3447] hover:border-[#F5C518]/50 rounded-xl bg-[#181E2A]/50 text-center space-y-2">
                <Upload className="w-6 h-6 text-[#F5C518] mx-auto" />
                <div className="text-xs text-gray-300">
                  <label className="text-[#F5C518] font-bold cursor-pointer hover:underline">
                    Click to select a file
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.json,.txt,.png,.jpg"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>{' '}
                  or paste document content below
                </div>
                <p className="text-[10px] text-gray-500">Supports PDF, Word (.docx), Excel (.xlsx), CSV, JSON, Images, Text</p>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Document Title *</label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. 2024/2025 Student Handbook"
                    className="w-full bg-[#181E2A] text-white p-2.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Category *</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as KnowledgeCategory)}
                    className="w-full bg-[#181E2A] text-white p-2.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* File Type & Source */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Format Type</label>
                  <select
                    value={docFileType}
                    onChange={(e) => setDocFileType(e.target.value as any)}
                    className="w-full bg-[#181E2A] text-white p-2.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs"
                  >
                    <option value="PDF">PDF Document</option>
                    <option value="DOCX">Word Document (.docx)</option>
                    <option value="XLSX">Excel Spreadsheet (.xlsx)</option>
                    <option value="CSV">CSV File</option>
                    <option value="JSON">JSON Dataset</option>
                    <option value="IMAGE">Image / Map</option>
                    <option value="TEXT">Plain Text</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Source / Department</label>
                  <input
                    type="text"
                    value={docSource}
                    onChange={(e) => setDocSource(e.target.value)}
                    placeholder="e.g. ABU Senate Registry"
                    className="w-full bg-[#181E2A] text-white p-2.5 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs"
                  />
                </div>
              </div>

              {/* Content Box */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Raw Text / Extract Content *</label>
                <textarea
                  required
                  rows={8}
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  placeholder="Paste or view extracted document text here..."
                  className="w-full bg-[#181E2A] text-white p-3 rounded-xl border border-[#2A3447] focus:outline-none focus:border-[#F5C518] text-xs font-mono"
                />
              </div>

              <div className="pt-3 border-t border-[#2A3447] flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 bg-[#181E2A] hover:bg-[#2A3447] text-gray-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2 bg-[#F5C518] hover:bg-[#d9ae14] text-[#0B0D11] text-xs font-bold rounded-xl flex items-center space-x-1.5"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Indexing with Gemma 4...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{editingDoc ? 'Update & Index' : 'Import & Index'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
