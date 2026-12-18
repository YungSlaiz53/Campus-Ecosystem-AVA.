export type ModuleId = 'dashboard' | 'lte' | 'pulse' | 'navigator' | 'advisor' | 'admin' | 'maintenance';

export type AdvisorSubmodule = 'cv' | 'cover-letter' | 'career-path' | 'industry' | 'cgpa' | 'therapy';

export type UserRole = 'student' | 'admin' | 'maintenance';

export interface UserActivityLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface CgpaHistoryItem {
  semesterName: string;
  gpa: number;
  cgpa: number;
  credits: number;
  gradePoints: number;
  date: string;
}

export interface CourseGradeEntry {
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  gradePoint: number;
  semester: string;
}

export interface UserProfile {
  id: string;
  name: string;
  studentId: string; // Registration Number e.g. U22CS1045 or ABU/CSC/22/1045
  regNumber: string;
  password?: string;
  role: UserRole;
  major: string;
  year: string;
  avatar: string;
  points: number;
  streakDays: number;
  lastActivityDate?: string;
  experience: number;
  level: number;
  quizzesCompleted: number;
  quizzesAttempted?: number;
  quizCorrectAnswers?: number;
  quizWrongAnswers?: number;
  highestQuizScore?: number;
  lowestQuizScore?: number;
  quizAccuracy: number;
  totalUploads: number;
  pdfStudiedCount?: number;
  studySessionsCount?: number;
  aiStudySessionsCount?: number;
  complaintsFiled: number;
  complaintsResolved?: number;
  complaintsPending?: number;
  careerDocsGenerated: number;
  coverLettersGenerated?: number;
  roadmapsViewed?: number;
  therapySessionsCount?: number;
  cgpaSessions: number;
  buildingsVisitedCount?: number;
  directionsRequestedCount?: number;
  navigatorSearches?: number;
  mapInteractionsCount?: number;
  cgpa: number;
  targetCgpa: number;
  completedCredits: number;
  remainingCredits: number;
  completedSemesters?: number;
  completedCoursesCount?: number;
  totalCreditUnits?: number;
  totalGradePoints?: number;
  cgpaHistory?: CgpaHistoryItem[];
  academicProgress?: CourseGradeEntry[];
  unlockedBadges: string[];
  rank: string;
  createdAt: string;
  lastLogin: string;
  status: 'active' | 'suspended' | 'pending_approval';
  notifications: string[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  createdAt: string;
  author: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  userRegNumber?: string;
}

export interface RewardPerk {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  category: 'library' | 'food' | 'printing' | 'recreation';
  icon: string;
  code: string;
  redeemed?: boolean;
}

// Learn to Earn Types
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  noteId: string;
  title: string;
  subject: string;
  questions: QuizQuestion[];
  pointsValue: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  createdAt: string;
}

export interface LectureNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  summary?: string;
  keyConcepts?: string[];
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  quizzes?: Quiz[];
  uploadedAt: string;
  fileSize?: string;
  fileName?: string;
}

export interface QuizResult {
  id: string;
  quizId: string;
  quizTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  pointsEarned: number;
  completedAt: string;
  userAnswers: number[];
}

// Campus Pulse Types
export type ComplaintCategory = 'Facilities' | 'IT & Tech' | 'Hostel Admin' | 'Sanitation' | 'Security';
export type ComplaintUrgency = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketStatus = 'Submitted' | 'Under Review' | 'Technician Dispatched' | 'Resolved';

export interface ComplaintTicket {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  urgency: ComplaintUrgency;
  location: string;
  buildingId?: string;
  imageEvidence?: string;
  reportedBy: string;
  reportedAt: string;
  status: TicketStatus;
  aiSuggestedDepartment?: string;
  aiEstimatedTurnaround?: string;
  aiActionPlan?: string;
  adminNotes?: string;
  upvotes: number;
  hasUpvoted?: boolean;
}

// Campus Navigator Types
export interface Building {
  id: string;
  name: string;
  code: string;
  category: 'Lecture' | 'Hostel' | 'Food' | 'Admin' | 'Recreation' | 'Library';
  coordinates: [number, number]; // [lat, lng]
  description: string;
  openingHours: string;
  departments: string[];
  facilities: string[];
  occupancyStatus: 'Low' | 'Moderate' | 'Busy' | 'Full';
  image?: string;
}

export interface NavigationRoute {
  from: string;
  to: string;
  distanceMeters: number;
  walkingMinutes: number;
  steps: string[];
}

// Campus Advisor Types
export interface CVData {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  education: {
    institution: string;
    degree: string;
    graduationYear: string;
    gpa: string;
  }[];
  experience: {
    title: string;
    company: string;
    duration: string;
    bullets: string[];
  }[];
  projects: {
    title: string;
    techStack: string;
    description: string;
  }[];
  skills: string[];
  aiSuggestions?: string[];
}

export interface CoverLetterData {
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  keySkillsToHighlight: string;
  generatedLetter?: string;
}

export interface CareerQuizAnswer {
  interests: string[];
  workStyle: string;
  favoriteSubjects: string[];
  skillStrengths: string[];
}

export interface CareerRecommendation {
  roleTitle: string;
  matchScore: number;
  industry: string;
  averageSalary: string;
  requiredSkills: string[];
  description: string;
  roadmap: string[];
}

export interface TherapyMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  sentiment?: 'stressed' | 'neutral' | 'calm' | 'encouraging';
}

// AI Configuration
export interface AiConfig {
  provider: 'ollama' | 'gemini' | 'offline';
  ollamaUrl: string;
  modelName: string;
  isConnected: boolean;
  activeProviderName: string;
}

// Knowledge Base Types
export type KnowledgeCategory =
  | 'Academic PDFs'
  | 'Student Handbook'
  | 'Academic Calendar'
  | 'Campus Maps'
  | 'Buildings'
  | 'Faculties'
  | 'Departments'
  | 'Courses'
  | 'Regulations'
  | 'Notices'
  | 'FAQs'
  | 'Hostel Information'
  | 'Career Resources'
  | 'Emergency Contacts'
  | 'Campus Services'
  | 'Staff Directory';

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: KnowledgeCategory;
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'CSV' | 'JSON' | 'IMAGE' | 'TEXT';
  content: string;
  summary: string;
  keyTerms: string[];
  source: string;
  fileSize: string;
  uploadedAt: string;
  updatedAt: string;
  indexingStatus: 'Indexed' | 'Processing' | 'Pending';
  isPreset?: boolean;
}

export interface KnowledgeSearchResult {
  document: KnowledgeDocument;
  relevanceScore: number;
  matchingExcerpt: string;
  aiExplanation?: string;
}
