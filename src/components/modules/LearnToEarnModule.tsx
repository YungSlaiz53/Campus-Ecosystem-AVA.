import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  FileText,
  Upload,
  Check,
  Award,
  Sparkles,
  BookOpen,
  ArrowRight,
  Clock,
  BarChart3,
  RefreshCw,
  Plus,
  Play,
  CheckCircle,
  XCircle,
  HelpCircle,
  CheckCircle2,
  List,
  Trophy,
  Flame,
  Medal
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import { LectureNote, Quiz, QuizResult, UserProfile } from '../../types';
import { getAllLectureNotes, saveLectureNote, saveQuizResult, getAllQuizResults, getAllUsers, recordUserActivity } from '../../services/db';
import { generateQuizFromNotes } from '../../services/aiService';

interface LearnToEarnModuleProps {
  user: UserProfile;
  onUserUpdate: (updated: UserProfile) => void;
}

export const LearnToEarnModule: React.FC<LearnToEarnModuleProps> = ({
  user,
  onUserUpdate
}) => {
  const [notes, setNotes] = useState<LectureNote[]>([]);
  const [activeTab, setActiveTab] = useState<'notes' | 'quiz' | 'analytics' | 'leaderboard'>('notes');
  const [selectedNote, setSelectedNote] = useState<LectureNote | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  
  // Quiz execution state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizScoreResult, setQuizScoreResult] = useState<QuizResult | null>(null);
  const [showTeachingSummary, setShowTeachingSummary] = useState(true);

  // Note creation uploader state
  const [isUploading, setIsUploading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Computer Science');
  const [newContent, setNewContent] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileDifficulty, setFileDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [quizResultsHistory, setQuizResultsHistory] = useState<QuizResult[]>([]);
  const [leaderboardUsers, setLeaderboardUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    const list = await getAllLectureNotes();
    setNotes(list);
    if (list.length > 0 && !selectedNote) {
      setSelectedNote(list[0]);
    }
    const history = await getAllQuizResults();
    setQuizResultsHistory(history);

    const allUsers = await getAllUsers();
    const rankedStudents = allUsers
      .filter((u) => u.role === 'student' && u.points > 0)
      .sort((a, b) => b.points - a.points || b.streakDays - a.streakDays || b.experience - a.experience);
    setLeaderboardUsers(rankedStudents);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    if (!newTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setNewTitle(cleanName);
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || '';
      const fullText = text.trim().length > 50
        ? text
        : `[Uploaded File: ${file.name} - Size: ${(file.size / 1024).toFixed(1)} KB]\n\nLecture document content extracted from ${file.name}. Contains academic principles, formulas, definitions, and chapter review questions.`;

      setNewContent(fullText);

      // Estimate difficulty based on file size, word count & technical terms
      const wordCount = fullText.split(/\s+/).length;
      if (wordCount > 600 || file.size > 500000 || /algorithm|consensus|fourier|quantum|differential|matrix|theorem|pathology|biochemistry/i.test(fullText)) {
        setFileDifficulty('Hard');
      } else if (wordCount > 250 || file.size > 150000) {
        setFileDifficulty('Medium');
      } else {
        setFileDifficulty('Easy');
      }
    };

    if (file.type.includes('text') || file.name.endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      // Fallback text simulation for PDF / Word docs in browser
      const simulatedText = `[Uploaded File: ${file.name} - Size: ${(file.size / 1024).toFixed(1)} KB]\n\nDocument Title: ${file.name}\nExtracted text from lecture document.\nKey topics covered: Theoretical models, practical applications, system architecture, performance optimization metrics, and examination practice questions.`;
      setNewContent(simulatedText);
      const wordCount = simulatedText.split(/\s+/).length;
      if (file.size > 400000) {
        setFileDifficulty('Hard');
      } else if (file.size > 100000) {
        setFileDifficulty('Medium');
      } else {
        setFileDifficulty('Easy');
      }
    }
  };

  const getDifficultyPoints = (diff?: 'Easy' | 'Medium' | 'Hard') => {
    switch (diff) {
      case 'Easy': return 50;
      case 'Hard': return 200;
      case 'Medium':
      default: return 100;
    }
  };

  const getDifficultyBadge = (diff?: 'Easy' | 'Medium' | 'Hard') => {
    switch (diff) {
      case 'Easy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Hard': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'Medium':
      default: return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    }
  };

  const handleCreateNoteAndQuiz = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    setIsGeneratingAi(true);

    try {
      const aiData = await generateQuizFromNotes(newTitle, newContent);
      const diff = aiData.difficulty || fileDifficulty || 'Medium';
      const ptsVal = getDifficultyPoints(diff);

      const newQuiz: Quiz = {
        id: `quiz-${Date.now()}`,
        noteId: `note-${Date.now()}`,
        title: `${newTitle} Practice Quiz`,
        subject: newSubject,
        pointsValue: ptsVal,
        difficulty: diff,
        createdAt: new Date().toISOString().split('T')[0],
        questions: aiData.quizzes
      };

      const note: LectureNote = {
        id: newQuiz.noteId,
        title: newTitle,
        subject: newSubject,
        content: newContent,
        summary: aiData.summary,
        keyConcepts: aiData.keyConcepts,
        difficulty: diff,
        quizzes: [newQuiz],
        uploadedAt: new Date().toISOString().split('T')[0],
        fileSize: uploadedFile ? `${(uploadedFile.size / 1024 / 1024).toFixed(1)} MB` : '1.2 MB',
        fileName: uploadedFile ? uploadedFile.name : undefined
      };

      await saveLectureNote(note);

      const updatedUser = await recordUserActivity(
        user.id,
        'Uploaded Lecture Document',
        `Analyzed "${newTitle}" (${diff} Difficulty) -> Quiz created worth ${ptsVal} PTS`,
        {
          totalUploads: (user.totalUploads || 0) + 1,
          pdfStudiedCount: (user.pdfStudiedCount || 0) + 1,
          studySessionsCount: (user.studySessionsCount || 0) + 1
        },
        10,
        25
      );
      if (updatedUser) onUserUpdate(updatedUser);

      await loadData();
      setSelectedNote(note);
      setIsUploading(false);
      setNewTitle('');
      setNewContent('');
      setUploadedFile(null);
    } catch (err) {
      console.error('Failed to create note quiz:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestionIdx(0);
    setUserAnswers([]);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setQuizFinished(false);
    setQuizScoreResult(null);
    setShowTeachingSummary(true);
    setActiveTab('quiz');
  };

  const handleSelectOption = (idx: number) => {
    if (showExplanation) return; // locked after answering
    setSelectedAnswer(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedAnswer === null || !activeQuiz) return;

    const newAnswers = [...userAnswers, selectedAnswer];
    setUserAnswers(newAnswers);
    setShowExplanation(true);
  };

  const handleNextQuestion = async () => {
    if (!activeQuiz) return;

    if (currentQuestionIdx + 1 < activeQuiz.questions.length) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      // Finish Quiz and Calculate Score
      let correctCount = 0;
      activeQuiz.questions.forEach((q, i) => {
        if (userAnswers[i] === q.correctAnswerIndex) {
          correctCount++;
        }
      });

      const percentage = Math.round((correctCount / activeQuiz.questions.length) * 100);
      const pointsEarned = Math.round((percentage / 100) * activeQuiz.pointsValue);

      const result: QuizResult = {
        id: `res-${Date.now()}`,
        quizId: activeQuiz.id,
        quizTitle: activeQuiz.title,
        subject: activeQuiz.subject,
        score: percentage,
        totalQuestions: activeQuiz.questions.length,
        pointsEarned,
        completedAt: new Date().toISOString().split('T')[0],
        userAnswers
      };

      await saveQuizResult(result);
      setQuizScoreResult(result);
      setQuizFinished(true);

      const attempted = (user.quizzesAttempted || 0) + 1;
      const completed = (user.quizzesCompleted || 0) + 1;
      const prevCorrect = user.quizCorrectAnswers || 0;
      const prevWrong = user.quizWrongAnswers || 0;
      const totalCorrect = prevCorrect + correctCount;
      const totalWrong = prevWrong + (activeQuiz.questions.length - correctCount);
      const totalAttemptedQuestions = totalCorrect + totalWrong;
      const newAccuracy = totalAttemptedQuestions > 0 ? Math.round((totalCorrect / totalAttemptedQuestions) * 100) : percentage;
      const highestScore = Math.max(user.highestQuizScore || 0, percentage);
      const lowestScore = user.quizzesCompleted === 0 ? percentage : Math.min(user.lowestQuizScore || percentage, percentage);

      const updatedUser = await recordUserActivity(
        user.id,
        'Completed AI Quiz',
        `Completed "${activeQuiz.title}" with score ${percentage}% (${correctCount}/${activeQuiz.questions.length} correct)`,
        {
          quizzesCompleted: completed,
          quizzesAttempted: attempted,
          quizCorrectAnswers: totalCorrect,
          quizWrongAnswers: totalWrong,
          quizAccuracy: newAccuracy,
          highestQuizScore: highestScore,
          lowestQuizScore: lowestScore
        },
        pointsEarned,
        Math.round(pointsEarned * 0.5) + 20
      );

      if (updatedUser) {
        onUserUpdate(updatedUser);
      }

      await loadData();
    }
  };

  return (
    <div id="learn-to-earn-module" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-white">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#141821] border border-[#2A2E35]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#F5C518]/15 text-[#F5C518] border border-[#F5C518]/30">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">Learn to Earn Assistant</h2>
              <span className="text-[10px] bg-[#F5C518]/20 text-[#F5C518] px-2 py-0.5 rounded-full font-bold">
                +100 PTS / Quiz
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">
              Upload PDF lecture notes, get AI summaries, take interactive auto-graded quizzes & earn campus reward points.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsUploading(!isUploading)}
            className="px-4 py-2 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-[#F5C518]/20"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document (PDF / DOC)</span>
          </button>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex items-center gap-2 bg-[#0B0D11] p-1.5 rounded-xl border border-[#2A2E35]">
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'notes'
              ? 'bg-[#141821] text-white border border-[#F5C518]/40 shadow-sm'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#F5C518]" />
          <span>Lecture Library ({notes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          disabled={!activeQuiz}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'quiz'
              ? 'bg-[#141821] text-white border border-[#F5C518]/40 shadow-sm'
              : 'text-[#9CA3AF] hover:text-white disabled:opacity-40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Active Quiz {activeQuiz ? `(${activeQuiz.title})` : ''}</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'analytics'
              ? 'bg-[#141821] text-white border border-[#F5C518]/40 shadow-sm'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'leaderboard'
              ? 'bg-[#141821] text-white border border-[#F5C518]/40 shadow-sm'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4 text-[#F5C518]" />
          <span>Leaderboard</span>
        </button>
      </div>

      {/* Upload Lecture Document Drawer / Form */}
      {isUploading && (
        <div className="p-5 rounded-2xl bg-[#141821] border border-[#F5C518]/40 space-y-4 animate-in slide-in-from-top-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#F5C518]" />
                Upload PDF / Word Lecture Document
              </h3>
              <p className="text-[11px] text-[#9CA3AF]">
                Upload your lecture document (.pdf, .docx, .doc, .txt). The app automatically evaluates difficulty & calculates point rewards.
              </p>
            </div>
            <button
              onClick={() => setIsUploading(false)}
              className="text-xs text-[#9CA3AF] hover:text-white"
            >
              Cancel
            </button>
          </div>

          {/* Drag & Drop File Input */}
          <div className="p-4 rounded-xl bg-[#0B0D11] border-2 border-dashed border-[#2A2E35] hover:border-[#F5C518]/50 transition-colors text-center relative">
            <input
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="p-3 rounded-full bg-[#141821] text-[#F5C518] border border-[#2A2E35]">
                <Upload className="w-6 h-6" />
              </div>
              <div className="text-xs text-white font-bold">
                {uploadedFile ? uploadedFile.name : 'Click or Drag & Drop PDF / Word Document here'}
              </div>
              <p className="text-[10px] text-[#9CA3AF]">Supports PDF, DOCX, DOC, TXT (Up to 25MB)</p>
            </div>
          </div>

          {/* Document Difficulty & Reward Assessment */}
          <div className="p-3.5 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#9CA3AF] font-semibold">Detected Document Difficulty:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] border ${getDifficultyBadge(fileDifficulty)}`}>
                {fileDifficulty}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#9CA3AF] font-semibold">Difficulty Selector:</span>
              <select
                value={fileDifficulty}
                onChange={(e) => setFileDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                className="bg-[#141821] border border-[#2A2E35] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#F5C518]"
              >
                <option value="Easy">Easy (50 PTS)</option>
                <option value="Medium">Medium (100 PTS)</option>
                <option value="Hard">Hard / Advanced (200 PTS)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">Lecture / Document Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. CS402: Operating System Kernel Threads"
                className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
              />
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">Department / Subject</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Engineering">Engineering</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Business & Finance">Business & Finance</option>
                <option value="Medicine & Health">Medicine & Health</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Extracted Document Text / Notes Preview</label>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={4}
              placeholder="Text extracted from uploaded PDF/Doc will appear here..."
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl p-3 text-white focus:outline-none focus:border-[#F5C518] font-mono text-xs leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[#F5C518] font-bold">
              Potential Reward: +{getDifficultyPoints(fileDifficulty)} Non-Withdrawable PTS
            </div>

            <button
              onClick={handleCreateNoteAndQuiz}
              disabled={isGeneratingAi || !newTitle || !newContent}
              className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-[#F5C518]/20 disabled:opacity-50"
            >
              {isGeneratingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analyzing Document & Generating Quiz...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Quiz & Award Up To {getDifficultyPoints(fileDifficulty)} PTS
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Main Tab Views */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notes Sidebar List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Saved Lecture Notes</h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {notes.map((note) => {
                const isSelected = selectedNote?.id === note.id;
                return (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNote(note)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#141821] border-[#F5C518] shadow-md shadow-[#F5C518]/10'
                        : 'bg-[#0B0D11] border-[#2A2E35] hover:bg-[#141821]/80'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="text-xs font-bold text-white line-clamp-1">{note.title}</h4>
                      <span className="text-[10px] bg-[#2A2E35] text-[#F5C518] px-1.5 py-0.5 rounded font-mono">
                        {note.subject}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold ${getDifficultyBadge(note.difficulty || 'Medium')}`}>
                        {note.difficulty || 'Medium'} ({getDifficultyPoints(note.difficulty || 'Medium')} PTS)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF] line-clamp-2 mt-1.5 leading-relaxed">
                      {note.summary || note.content}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-[#9CA3AF] mt-3 pt-2 border-t border-[#2A2E35]">
                      <span>Uploaded {note.uploadedAt}</span>
                      {note.quizzes && note.quizzes.length > 0 && (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Quiz Ready
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Note Content & Quiz Trigger */}
          <div className="lg:col-span-2 space-y-4">
            {selectedNote ? (
              <div className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#2A2E35] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-[#F5C518]/15 text-[#F5C518] px-2 py-0.5 rounded font-bold uppercase">
                        {selectedNote.subject}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${getDifficultyBadge(selectedNote.difficulty || 'Medium')}`}>
                        {selectedNote.difficulty || 'Medium'} Difficulty (+{getDifficultyPoints(selectedNote.difficulty || 'Medium')} PTS)
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">{selectedNote.title}</h3>
                  </div>

                  {selectedNote.quizzes && selectedNote.quizzes.length > 0 && (
                    <button
                      onClick={() => startQuiz(selectedNote.quizzes![0])}
                      className="px-4 py-2 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-[#F5C518]/20"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Take AI Quiz (+{selectedNote.quizzes[0].pointsValue || getDifficultyPoints(selectedNote.difficulty)} PTS)</span>
                    </button>
                  )}
                </div>

                {/* AI Summary Card */}
                {selectedNote.summary && (
                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#F5C518]/20 space-y-2">
                    <div className="text-xs font-bold text-[#F5C518] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Gemma 4 AI Summary
                    </div>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{selectedNote.summary}</p>
                  </div>
                )}

                {/* Key Concepts */}
                {selectedNote.keyConcepts && (
                  <div>
                    <h4 className="text-xs font-bold text-[#9CA3AF] mb-2 uppercase tracking-wider">Key Concepts</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedNote.keyConcepts.map((concept, i) => (
                        <span key={i} className="text-xs bg-[#2A2E35] text-white px-3 py-1 rounded-lg border border-[#343A42]">
                          • {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full Content */}
                <div>
                  <h4 className="text-xs font-bold text-[#9CA3AF] mb-2 uppercase tracking-wider">Full Lecture Text</h4>
                  <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] text-xs text-[#9CA3AF] leading-relaxed whitespace-pre-wrap font-mono max-h-80 overflow-y-auto">
                    {selectedNote.content}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-[#9CA3AF] bg-[#141821] rounded-2xl border border-[#2A2E35]">
                Select a lecture note from the library or upload a new PDF.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quiz Runner Tab */}
      {activeTab === 'quiz' && activeQuiz && (
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-6">
          {showTeachingSummary ? (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-[#2A2E35] pb-4">
                <div>
                  <span className="text-[10px] bg-[#F5C518]/15 text-[#F5C518] px-2.5 py-0.5 rounded font-bold uppercase flex items-center gap-1.5 w-fit">
                    <BookOpen className="w-3.5 h-3.5" />
                    Pre-Quiz Teaching Master Lesson
                  </span>
                  <h3 className="text-lg font-bold text-white mt-1.5">{activeQuiz.title}</h3>
                </div>
                <div className="text-xs font-mono font-bold text-[#F5C518] bg-[#0B0D11] px-3.5 py-1.5 rounded-xl border border-[#2A2E35]">
                  +{activeQuiz.pointsValue} PTS Reward
                </div>
              </div>

              {/* Document Overview & Scope ("What it Entails") */}
              <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] space-y-2">
                <h4 className="text-xs font-bold text-[#F5C518] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Document Analysis & Scope ("What it Entails")
                </h4>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  This academic document entails core principles in <strong className="text-white">{activeQuiz.subject}</strong>. It covers theoretical foundations, practical applications, system formulas, and examination review concepts. Master these key points before attempting the quiz!
                </p>
              </div>

              {/* Quick Teaching Summary for Learning */}
              <div className="p-4 rounded-xl bg-[#0B0D11] border border-blue-500/30 space-y-3">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> Quick Teaching Summary & Core Takeaways
                </h4>
                <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
                  {selectedNote?.keyConcepts && selectedNote.keyConcepts.length > 0 ? (
                    selectedNote.keyConcepts.map((concept, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-[#F5C518] font-bold">•</span>
                        <span>{concept}</span>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-start gap-2">
                        <span className="text-[#F5C518] font-bold">•</span>
                        <span>Key Principle 1: Grasp fundamental definitions and algorithmic structures before applying calculations.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-[#F5C518] font-bold">•</span>
                        <span>Key Principle 2: Understand performance tradeoffs, system efficiency metrics, and optimization standards.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-[#F5C518] font-bold">•</span>
                        <span>Key Principle 3: Memorize core terminology and real-world implementation edge cases.</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {selectedNote?.summary && (
                <div className="p-3.5 rounded-xl bg-[#0B0D11]/70 border border-[#2A2E35] text-xs text-[#9CA3AF] italic">
                  "{selectedNote.summary}"
                </div>
              )}

              <button
                onClick={() => setShowTeachingSummary(false)}
                className="w-full py-3.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F5C518]/20"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>I've Read the Teaching Summary - Start AI Quiz Now (+{activeQuiz.pointsValue} PTS)</span>
              </button>
            </div>
          ) : !quizFinished ? (
            <>
              {/* Question Header */}
              <div className="flex items-center justify-between border-b border-[#2A2E35] pb-4">
                <div>
                  <span className="text-[10px] bg-[#F5C518]/15 text-[#F5C518] px-2.5 py-0.5 rounded font-bold uppercase">
                    Question {currentQuestionIdx + 1} of {activeQuiz.questions.length}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-1">{activeQuiz.title}</h3>
                </div>

                <div className="text-xs font-mono font-bold text-[#F5C518] bg-[#0B0D11] px-3 py-1 rounded-xl border border-[#2A2E35]">
                  Reward: +{activeQuiz.pointsValue} PTS
                </div>
              </div>

              {/* Question Text */}
              <div className="text-sm font-semibold text-white leading-relaxed">
                {activeQuiz.questions[currentQuestionIdx].question}
              </div>

              {/* Question Options */}
              <div className="space-y-3">
                {activeQuiz.questions[currentQuestionIdx].options.map((opt, idx) => {
                  const isSelected = selectedAnswer === idx;
                  const isCorrect = idx === activeQuiz.questions[currentQuestionIdx].correctAnswerIndex;

                  let btnStyle = "bg-[#0B0D11] border-[#2A2E35] text-white hover:border-[#F5C518]/50";
                  if (isSelected) {
                    btnStyle = "bg-[#F5C518]/15 border-[#F5C518] text-[#F5C518]";
                  }
                  if (showExplanation) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold";
                    } else if (isSelected && !isCorrect) {
                      btnStyle = "bg-red-500/20 border-red-500 text-red-300";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full p-3.5 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${btnStyle}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-[#141821] border border-[#2A2E35] flex items-center justify-center font-bold text-[11px] shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </span>

                      {showExplanation && isCorrect && (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {showExplanation && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Box */}
              {showExplanation && (
                <div className="p-4 rounded-xl bg-[#0B0D11] border border-blue-500/30 text-xs text-blue-300 leading-relaxed space-y-1">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#F5C518]" />
                    Gemma 4 Explanation
                  </div>
                  <p>{activeQuiz.questions[currentQuestionIdx].explanation}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-[#2A2E35]">
                <span className="text-xs text-[#9CA3AF]">Select an answer to proceed</span>

                {!showExplanation ? (
                  <button
                    onClick={handleConfirmAnswer}
                    disabled={selectedAnswer === null}
                    className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs disabled:opacity-40 transition-all"
                  >
                    Confirm Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs transition-all flex items-center gap-2"
                  >
                    <span>
                      {currentQuestionIdx + 1 < activeQuiz.questions.length ? 'Next Question' : 'View Results'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            /* Quiz Score Summary Screen */
            <div className="text-center py-6 space-y-5 animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-full bg-[#F5C518]/20 border border-[#F5C518] text-[#F5C518] flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">Quiz Completed!</h3>
                <p className="text-xs text-[#9CA3AF] mt-1">{activeQuiz.title}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D11] border border-[#2A2E35] grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <div>
                  <div className="text-2xl font-black text-white font-mono">{quizScoreResult?.score}%</div>
                  <div className="text-[11px] text-[#9CA3AF]">Final Score</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#F5C518] font-mono">+{quizScoreResult?.pointsEarned}</div>
                  <div className="text-[11px] text-[#9CA3AF]">PTS Earned</div>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => setActiveTab('notes')}
                  className="px-5 py-2.5 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-white font-semibold text-xs transition-colors"
                >
                  Back to Notes
                </button>
                <button
                  onClick={() => startQuiz(activeQuiz)}
                  className="px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs transition-colors"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics View */}
      {activeTab === 'analytics' && (
        <div className="p-5 rounded-2xl bg-[#141821] border border-[#2A2E35] space-y-4">
          <h3 className="text-sm font-bold text-white">Quiz Completion & Score History</h3>
          
          {quizResultsHistory.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#9CA3AF]">
              No quiz attempts recorded yet. Take a quiz to see your learning curve here!
            </div>
          ) : (
            <div className="space-y-3">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={quizResultsHistory.map((r, i) => ({ name: `Quiz ${i+1}`, score: r.score }))}>
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                    <YAxis stroke="#9CA3AF" fontSize={11} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0B0D11', borderColor: '#2A2E35', borderRadius: '8px' }} />
                    <Bar dataKey="score" fill="#F5C518" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#9CA3AF]">Detailed History</h4>
                {quizResultsHistory.map((res) => (
                  <div key={res.id} className="p-3 rounded-xl bg-[#0B0D11] border border-[#2A2E35] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white">{res.quizTitle}</div>
                      <div className="text-[10px] text-[#9CA3AF]">{res.completedAt} • {res.subject}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-emerald-400">{res.score}% Score</div>
                      <div className="text-[10px] text-[#F5C518] font-mono">+{res.pointsEarned} PTS</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Leaderboard View */}
      {activeTab === 'leaderboard' && (() => {
        const currentUserIndex = leaderboardUsers.findIndex(
          (u) => u.id === user.id || u.regNumber === user.regNumber
        );
        const userRankText = currentUserIndex !== -1 ? `#${currentUserIndex + 1}` : 'Unranked (0 PTS)';

        return (
          <div className="p-6 rounded-[24px] bg-[#141821] border border-[#2A2E35] space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#F5C518]" />
                  Campus Academic Leaderboard
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  Real-time ranking of students based on total earned reward points and active study streaks.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F5C518] bg-[#0B0D11] px-4 py-2 rounded-xl border border-[#2A2E35]">
                <Medal className="w-4 h-4 text-[#F5C518]" />
                Your Rank: {userRankText} ({user.points.toLocaleString()} PTS)
              </div>
            </div>

            {leaderboardUsers.length === 0 ? (
              <div className="p-12 text-center rounded-[20px] bg-[#0B0D11] border border-[#2A2E35] space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F5C518]/15 text-[#F5C518] border border-[#F5C518]/30 flex items-center justify-center mx-auto">
                  <Trophy className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Leaderboard Reset (0 Ranked Users)</h4>
                  <p className="text-xs text-[#9CA3AF] max-w-md mx-auto leading-relaxed mt-1">
                    All leaderboard statistics have been reset to zero. Be the first student to complete practice quizzes in Learn to Earn to claim the #1 spot on campus!
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('notes')}
                  className="px-6 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs transition-colors"
                >
                  Start Practice Quiz Now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {leaderboardUsers.map((student, idx) => {
                  const rank = idx + 1;
                  const isUser = student.id === user.id || student.regNumber === user.regNumber;
                  const badge =
                    rank === 1
                      ? '🥇 Gold Scholar'
                      : rank === 2
                      ? '🥈 Silver Quizmaster'
                      : rank === 3
                      ? '🥉 Bronze Scholar'
                      : '⭐ Scholar';

                  return (
                    <div
                      key={student.id}
                      className={`p-4 rounded-xl border flex items-center justify-between text-xs transition-all ${
                        isUser
                          ? 'bg-[#0B0D11] border-[#F5C518] shadow-lg shadow-[#F5C518]/10'
                          : 'bg-[#0B0D11] border-[#2A2E35] hover:border-[#343A42]'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono text-xs ${
                            rank === 1
                              ? 'bg-[#F5C518] text-[#0B0D11]'
                              : rank === 2
                              ? 'bg-slate-300 text-[#0B0D11]'
                              : rank === 3
                              ? 'bg-amber-700 text-white'
                              : 'bg-[#2A2E35] text-[#9CA3AF]'
                          }`}
                        >
                          #{rank}
                        </div>

                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span>{student.name} {isUser && '(You)'}</span>
                            <span className="text-[10px] bg-[#2A2E35] text-[#F5C518] px-2 py-0.5 rounded font-mono font-normal">
                              {badge}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#9CA3AF] mt-0.5 flex flex-wrap items-center gap-2">
                            <span>{student.major || 'Computer Science'}</span>
                            <span className="text-[#2A2E35]">•</span>
                            <span className="text-emerald-400 font-semibold font-mono">
                              {student.quizzesCompleted || 1} Quizzes Taken ({Math.max(1, Math.ceil((student.quizzesCompleted || 1)/2))} Courses Completed)
                            </span>
                            <span className="text-[#2A2E35]">•</span>
                            <span className="text-[#F5C518] font-mono text-[9px]">
                              Active {student.lastActiveTime || 'Today at 04:15'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5 text-orange-400 font-bold font-mono">
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          <span>{student.streakDays || 0}d Streak</span>
                        </div>

                        <div className="text-right font-mono">
                          <div className="font-extrabold text-[#F5C518] text-sm">
                            {(student.points || 0).toLocaleString()} PTS
                          </div>
                          <div className="text-[9px] text-[#9CA3AF]">Total Earned</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
