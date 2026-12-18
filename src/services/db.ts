import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  UserProfile,
  LectureNote,
  QuizResult,
  ComplaintTicket,
  CVData,
  TherapyMessage,
  RewardPerk,
  Announcement,
  SystemLog,
  KnowledgeDocument,
  KnowledgeSearchResult,
  UserActivityLog,
  CgpaHistoryItem,
  CourseGradeEntry
} from '../types';
import {
  INITIAL_USER,
  INITIAL_NOTES,
  INITIAL_COMPLAINTS,
  INITIAL_CV
} from '../data/mockData';
import { INITIAL_ABU_KNOWLEDGE } from '../data/abuKnowledgeData';

interface CampusDBSchema extends DBSchema {
  userProfile: {
    key: string;
    value: UserProfile;
  };
  users: {
    key: string;
    value: UserProfile;
  };
  lectureNotes: {
    key: string;
    value: LectureNote;
  };
  quizResults: {
    key: string;
    value: QuizResult;
  };
  complaints: {
    key: string;
    value: ComplaintTicket;
  };
  cvData: {
    key: string;
    value: CVData;
  };
  therapyMessages: {
    key: string;
    value: TherapyMessage;
  };
  redeemedPerks: {
    key: string;
    value: RewardPerk;
  };
  announcements: {
    key: string;
    value: Announcement;
  };
  systemLogs: {
    key: string;
    value: SystemLog;
  };
  knowledgeBase: {
    key: string;
    value: KnowledgeDocument;
  };
  activityLogs: {
    key: string;
    value: UserActivityLog;
  };
}

const DB_NAME = 'CampusEcosystemDB';
const DB_VERSION = 4;

let dbPromise: Promise<IDBPDatabase<CampusDBSchema>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<CampusDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('userProfile')) {
          db.createObjectStore('userProfile');
        }
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('lectureNotes')) {
          db.createObjectStore('lectureNotes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('quizResults')) {
          db.createObjectStore('quizResults', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('complaints')) {
          db.createObjectStore('complaints', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('cvData')) {
          db.createObjectStore('cvData');
        }
        if (!db.objectStoreNames.contains('therapyMessages')) {
          db.createObjectStore('therapyMessages', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('redeemedPerks')) {
          db.createObjectStore('redeemedPerks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('announcements')) {
          db.createObjectStore('announcements', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('systemLogs')) {
          db.createObjectStore('systemLogs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('knowledgeBase')) {
          db.createObjectStore('knowledgeBase', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('activityLogs')) {
          db.createObjectStore('activityLogs', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}


// Default Accounts
export const DEFAULT_ADMIN_1: UserProfile = {
  id: "admin-001",
  name: "System Administrator 1",
  studentId: "CEM-Admin1",
  regNumber: "CEM-Admin1",
  role: "admin",
  major: "System Architecture",
  year: "System Administrator",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80",
  points: 0,
  streakDays: 0,
  experience: 0,
  level: 1,
  quizzesCompleted: 0,
  quizAccuracy: 0,
  totalUploads: 0,
  complaintsFiled: 0,
  careerDocsGenerated: 0,
  navigatorSearches: 0,
  cgpaSessions: 0,
  cgpa: 4.0,
  targetCgpa: 4.0,
  completedCredits: 0,
  remainingCredits: 0,
  unlockedBadges: ["Root Admin"],
  rank: "System Master",
  createdAt: new Date().toISOString(),
  lastLogin: new Date().toISOString(),
  status: "active",
  notifications: ["Welcome to Campus Ecosystem System Administrator 1 Portal."]
};

export const DEFAULT_ADMIN_2: UserProfile = {
  id: "admin-002",
  name: "System Administrator 2",
  studentId: "CEM-Admin2",
  regNumber: "CEM-Admin2",
  role: "admin",
  major: "System Control & Security",
  year: "System Administrator",
  avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=250&q=80",
  points: 0,
  streakDays: 0,
  experience: 0,
  level: 1,
  quizzesCompleted: 0,
  quizAccuracy: 0,
  totalUploads: 0,
  complaintsFiled: 0,
  careerDocsGenerated: 0,
  navigatorSearches: 0,
  cgpaSessions: 0,
  cgpa: 4.0,
  targetCgpa: 4.0,
  completedCredits: 0,
  remainingCredits: 0,
  unlockedBadges: ["Root Admin"],
  rank: "System Master",
  createdAt: new Date().toISOString(),
  lastLogin: new Date().toISOString(),
  status: "active",
  notifications: ["Welcome to Campus Ecosystem System Administrator 2 Portal."]
};

// Full Local System Reset - Day One Clean State
export async function performFullSystemReset(): Promise<void> {
  const db = await getDB();

  // Clear all dynamic data collections
  await db.clear('users');
  await db.clear('userProfile');
  await db.clear('lectureNotes');
  await db.clear('complaints');
  await db.clear('cvData');
  await db.clear('redeemedPerks');
  await db.clear('announcements');
  await db.clear('systemLogs');

  // Clear local storage session tokens
  localStorage.removeItem('campus_active_user_id');

  // Re-seed ONLY the 2 Administrator accounts
  await db.put('users', DEFAULT_ADMIN_1);
  await db.put('users', DEFAULT_ADMIN_2);

  // Initialize Knowledge Base if empty
  const existingKnowledge = await db.getAll('knowledgeBase');
  if (existingKnowledge.length === 0) {
    for (const doc of INITIAL_ABU_KNOWLEDGE) {
      await db.put('knowledgeBase', doc);
    }
  }

  // Create clean initial audit log
  await db.put('systemLogs', {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: 'SYSTEM_RESET',
    details: 'System fully reset to Day One state. Only CEM-Admin1 and CEM-Admin2 accounts present.',
    userRegNumber: 'CEM-Admin1'
  });
}

// Seed initial data if empty
export async function seedInitialData() {
  const db = await getDB();

  const allUsers = await db.getAll('users');
  const hasAdmin1 = allUsers.some(u => u.regNumber.toUpperCase() === 'CEM-ADMIN1');
  const hasAdmin2 = allUsers.some(u => u.regNumber.toUpperCase() === 'CEM-ADMIN2');
  const hasLegacyMockUsers = allUsers.some(
    u => u.id === 'std-001' || u.regNumber === 'U22CS1045' || u.id === 'maint-001' || u.regNumber === 'ADMIN001'
  );

  if (!hasAdmin1 || !hasAdmin2 || hasLegacyMockUsers) {
    await performFullSystemReset();
  }
}


// Auth & User Management Functions
export async function registerStudent(
  fullName: string,
  regNumber: string,
  password: string
): Promise<UserProfile> {
  const db = await getDB();
  const cleanReg = regNumber.trim().toUpperCase();

  // Check uniqueness
  const allUsers = await db.getAll('users');
  const existing = allUsers.find(
    (u) => u.regNumber.toUpperCase() === cleanReg || u.studentId.toUpperCase() === cleanReg
  );

  if (existing) {
    throw new Error(`Registration Number ${cleanReg} is already registered.`);
  }

  const newId = `std-${Date.now()}`;
  const now = new Date().toISOString();

  // Fresh user with ZERO progress
  const newUser: UserProfile = {
    id: newId,
    name: fullName.trim(),
    studentId: cleanReg,
    regNumber: cleanReg,
    password: password,
    role: 'student',
    major: 'Computer Science',
    year: 'Year 1 (Freshman)',
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanReg}`,
    points: 0,
    streakDays: 0,
    lastActivityDate: now.split('T')[0],
    experience: 0,
    level: 1,
    quizzesCompleted: 0,
    quizzesAttempted: 0,
    quizCorrectAnswers: 0,
    quizWrongAnswers: 0,
    highestQuizScore: 0,
    lowestQuizScore: 0,
    quizAccuracy: 0,
    totalUploads: 0,
    pdfStudiedCount: 0,
    studySessionsCount: 0,
    aiStudySessionsCount: 0,
    complaintsFiled: 0,
    complaintsResolved: 0,
    complaintsPending: 0,
    careerDocsGenerated: 0,
    coverLettersGenerated: 0,
    roadmapsViewed: 0,
    therapySessionsCount: 0,
    cgpaSessions: 0,
    buildingsVisitedCount: 0,
    directionsRequestedCount: 0,
    mapInteractionsCount: 0,
    cgpa: 0.0,
    targetCgpa: 0.0,
    completedCredits: 0,
    remainingCredits: 120,
    completedSemesters: 0,
    completedCoursesCount: 0,
    totalCreditUnits: 0,
    totalGradePoints: 0,
    cgpaHistory: [],
    academicProgress: [],
    unlockedBadges: [],
    rank: 'Beginner',
    createdAt: now,
    lastLogin: now,
    status: 'active',
    notifications: [`Welcome to Campus Ecosystem, ${fullName.trim()}!`]
  };

  await db.put('users', newUser);
  const { password: _omittedPassword, ...sessionUser } = newUser;
  await db.put('userProfile', sessionUser, 'current');
  localStorage.setItem('campus_active_user_id', newId);

  await addSystemLog('USER_REGISTERED', `Student registered: ${fullName} (${cleanReg})`, cleanReg);
  await recordUserActivity(newId, 'Account Registered', `Created new student account for ${fullName} (${cleanReg})`);

  return sessionUser;
}

export async function loginUser(regNumber: string, password: string): Promise<UserProfile> {
  const db = await getDB();
  const cleanReg = regNumber.trim().toUpperCase();

  const allUsers = await db.getAll('users');
  const user = allUsers.find(
    (u) => u.regNumber.toUpperCase() === cleanReg || u.studentId.toUpperCase() === cleanReg
  );

  if (!user) {
    throw new Error('Invalid Registration Number or Password.');
  }

  if (user.role === 'admin') {
    throw new Error('Administrator accounts must authenticate through the server-verified Admin tab.');
  }

  if (user.password && user.password !== password) {
    throw new Error('Invalid Registration Number or Password.');
  }

  if (user.status === 'pending_approval') {
    throw new Error('Your staff account is pending Administrator approval. Please contact an Admin.');
  }

  if (user.status === 'suspended') {
    throw new Error('Your account has been suspended by the Administrator.');
  }

  const updatedUser: UserProfile = {
    ...user,
    lastLogin: new Date().toISOString()
  };

  await db.put('users', updatedUser);
  const { password: _omittedPassword, ...sessionUser } = updatedUser;
  await db.put('userProfile', sessionUser, 'current');
  localStorage.setItem('campus_active_user_id', updatedUser.id);

  await addSystemLog('USER_LOGIN', `User logged in: ${updatedUser.name} [${updatedUser.role}]`, updatedUser.regNumber);
  const logged = await recordUserActivity(updatedUser.id, 'Logged In', `Logged into Campus Ecosystem as ${updatedUser.role}`);

  return logged || sessionUser;
}

export async function activateVerifiedAdminSession(adminProfile: {
  id: string;
  name: string;
  regNumber: string;
}): Promise<UserProfile> {
  const db = await getDB();
  const existing = await db.get('users', adminProfile.id);
  const base = adminProfile.id === 'admin-002' ? DEFAULT_ADMIN_2 : DEFAULT_ADMIN_1;
  const { password: _removed, ...safeBase } = existing || base;
  const updatedAdmin: UserProfile = {
    ...safeBase,
    id: adminProfile.id,
    name: adminProfile.name,
    studentId: adminProfile.regNumber,
    regNumber: adminProfile.regNumber,
    role: 'admin',
    status: 'active',
    lastLogin: new Date().toISOString(),
  };

  await db.put('users', updatedAdmin);
  await db.put('userProfile', updatedAdmin, 'current');
  localStorage.setItem('campus_active_user_id', updatedAdmin.id);
  await addSystemLog('ADMIN_LOGIN', `Server-verified administrator login: ${updatedAdmin.name}`, updatedAdmin.regNumber);
  return updatedAdmin;
}

export async function registerStaff(
  fullName: string,
  staffId: string,
  password: string
): Promise<UserProfile> {
  const db = await getDB();
  const cleanId = staffId.trim().toUpperCase();

  const allUsers = await db.getAll('users');
  const existing = allUsers.find(
    (u) => u.regNumber.toUpperCase() === cleanId || u.studentId.toUpperCase() === cleanId
  );

  if (existing) {
    throw new Error(`Staff ID ${cleanId} is already registered.`);
  }

  const newId = `maint-${Date.now()}`;
  const now = new Date().toISOString();

  const newStaff: UserProfile = {
    id: newId,
    name: fullName.trim(),
    studentId: cleanId,
    regNumber: cleanId,
    password: password,
    role: 'maintenance',
    major: 'Campus Facilities & Infrastructure',
    year: 'Staff Member',
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanId}`,
    points: 0,
    streakDays: 0,
    experience: 0,
    level: 1,
    quizzesCompleted: 0,
    quizAccuracy: 0,
    totalUploads: 0,
    complaintsFiled: 0,
    careerDocsGenerated: 0,
    navigatorSearches: 0,
    cgpaSessions: 0,
    cgpa: 0.0,
    targetCgpa: 4.0,
    completedCredits: 0,
    remainingCredits: 0,
    unlockedBadges: [],
    rank: 'Staff',
    createdAt: now,
    lastLogin: now,
    status: 'pending_approval',
    notifications: [`Welcome ${fullName.trim()}! Your staff account is pending administrator approval.`]
  };

  await db.put('users', newStaff);
  await addSystemLog('STAFF_REGISTERED', `Staff registered: ${fullName} (${cleanId}) - Pending Approval`, cleanId);

  return newStaff;
}

export async function logoutUser(): Promise<void> {
  const db = await getDB();
  await db.delete('userProfile', 'current');
  localStorage.removeItem('campus_active_user_id');
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('userProfile', 'current');
  if (user) return user;

  const activeId = localStorage.getItem('campus_active_user_id');
  if (activeId) {
    const fetched = await db.get('users', activeId);
    if (fetched) return fetched;
  }

  return null;
}

export async function updateUserProfile(user: UserProfile): Promise<UserProfile> {
  const db = await getDB();
  await db.put('users', user);
  await db.put('userProfile', user, 'current');
  return user;
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const db = await getDB();
  return await db.getAll('users');
}

export async function deleteUser(userId: string): Promise<void> {
  const db = await getDB();
  const user = await db.get('users', userId);
  await db.delete('users', userId);
  if (user) {
    await addSystemLog('USER_DELETED', `Deleted user account: ${user.name} (${user.regNumber})`);
  }
}

export async function toggleUserStatus(userId: string): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (user) {
    if (user.status === 'pending_approval') {
      user.status = 'active';
    } else {
      user.status = user.status === 'active' ? 'suspended' : 'active';
    }
    await db.put('users', user);
    await addSystemLog('USER_STATUS_CHANGE', `User ${user.name} status set to ${user.status}`, user.regNumber);
    return user;
  }
  return null;
}

export async function resetUserProgress(userId: string): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (user) {
    user.points = 0;
    user.streakDays = 0;
    user.experience = 0;
    user.level = 1;
    user.quizzesCompleted = 0;
    user.quizAccuracy = 0;
    user.totalUploads = 0;
    user.complaintsFiled = 0;
    user.careerDocsGenerated = 0;
    user.navigatorSearches = 0;
    user.cgpaSessions = 0;
    user.unlockedBadges = [];
    user.rank = 'Beginner';

    await db.put('users', user);
    const currentUser = await db.get('userProfile', 'current');
    if (currentUser && currentUser.id === userId) {
      await db.put('userProfile', user, 'current');
    }
    await addSystemLog('USER_PROGRESS_RESET', `Progress reset for ${user.name}`, user.regNumber);
    return user;
  }
  return null;
}

// Level & Rank Progression Engine
export function calculateLevelAndRank(xp: number): { level: number; rank: string } {
  if (xp >= 3500) return { level: 7, rank: 'Grandmaster Scholar' };
  if (xp >= 2000) return { level: 6, rank: 'Master Scholar' };
  if (xp >= 1000) return { level: 5, rank: 'Campus Expert' };
  if (xp >= 500) return { level: 4, rank: 'Academic Scholar' };
  if (xp >= 250) return { level: 3, rank: 'Campus Explorer' };
  if (xp >= 100) return { level: 2, rank: 'Active Learner' };
  return { level: 1, rank: 'Beginner' };
}

// Daily Streak Engine
export function updateStreak(lastDateStr: string | undefined, currentStreak: number): { streakDays: number; lastActivityDate: string } {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0]; // YYYY-MM-DD

  if (!lastDateStr) {
    return { streakDays: 1, lastActivityDate: todayStr };
  }

  const lastDate = new Date(lastDateStr);
  const todayDate = new Date(todayStr);

  const diffTime = todayDate.getTime() - lastDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 0) {
    return { streakDays: Math.max(1, currentStreak), lastActivityDate: todayStr };
  } else if (diffDays === 1) {
    return { streakDays: Math.max(1, currentStreak) + 1, lastActivityDate: todayStr };
  } else {
    return { streakDays: 1, lastActivityDate: todayStr };
  }
}

// Automatic Badges/Achievements Check
export function checkBadgesToUnlock(user: UserProfile): string[] {
  const currentBadges = new Set(user.unlockedBadges || []);

  if (user.quizzesCompleted >= 1) currentBadges.add('First Quiz Completed');
  if (user.quizzesCompleted >= 5 && (user.quizAccuracy || 0) >= 80) currentBadges.add('Quiz Master');
  if (user.streakDays >= 7) currentBadges.add('7-Day Learning Streak');
  if (user.points >= 100) currentBadges.add('100 Reward Points Earned');
  if (user.complaintsFiled >= 1) currentBadges.add('Campus Protector');
  if (user.careerDocsGenerated >= 1) currentBadges.add('Career Ready');
  if ((user.aiStudySessionsCount || 0) >= 1 || (user.therapySessionsCount || 0) >= 1) currentBadges.add('AI Pioneer');
  if (user.navigatorSearches >= 5) currentBadges.add('Campus Explorer');
  if (user.level >= 3 || user.cgpa >= 3.5) currentBadges.add('Academic Achiever');
  if (user.experience >= 500) currentBadges.add('Gemma 4 Scholar');

  return Array.from(currentBadges);
}

// User Activity Logger & Real-Time Stats Synchronizer
export async function recordUserActivity(
  userId: string,
  action: string,
  details: string,
  statUpdates?: Partial<UserProfile>,
  pointsDelta: number = 0,
  xpDelta: number = 0
): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (!user) return null;

  // 1. Calculate Daily Streak
  const { streakDays, lastActivityDate } = updateStreak(user.lastActivityDate, user.streakDays || 0);

  // 2. Accumulate XP & Points
  const newXp = Math.max(0, (user.experience || 0) + xpDelta);
  const newPoints = Math.max(0, (user.points || 0) + pointsDelta);
  const { level, rank } = calculateLevelAndRank(newXp);

  // 3. Build updated user profile
  const updatedUser: UserProfile = {
    ...user,
    ...statUpdates,
    points: newPoints,
    experience: newXp,
    level,
    rank,
    streakDays,
    lastActivityDate
  };

  // Evaluate unlocked achievements
  updatedUser.unlockedBadges = checkBadgesToUnlock(updatedUser);

  // 4. Save to IndexedDB
  await db.put('users', updatedUser);
  const currentUser = await db.get('userProfile', 'current');
  if (currentUser && currentUser.id === userId) {
    await db.put('userProfile', updatedUser, 'current');
  }

  // 5. Save activity log
  const log: UserActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    userId,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  await db.put('activityLogs', log);

  return updatedUser;
}

export async function getUserActivityLogs(userId: string): Promise<UserActivityLog[]> {
  const db = await getDB();
  const logs = await db.getAll('activityLogs');
  return logs
    .filter((l) => l.userId === userId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// CGPA Reset Functions
export async function resetStudentCgpa(userId: string, adminName: string = 'Administrator'): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (!user) return null;

  user.cgpa = 0.00;
  user.targetCgpa = 0.00;
  user.completedSemesters = 0;
  user.completedCoursesCount = 0;
  user.totalCreditUnits = 0;
  user.totalGradePoints = 0;
  user.completedCredits = 0;
  user.remainingCredits = 120;
  user.cgpaHistory = [];
  user.academicProgress = [];

  await db.put('users', user);
  const currentUser = await db.get('userProfile', 'current');
  if (currentUser && currentUser.id === userId) {
    await db.put('userProfile', user, 'current');
  }

  await addSystemLog('CGPA_RESET', `CGPA reset to 0.00 for student: ${user.name} (${user.regNumber}) by ${adminName}`, adminName);
  await recordUserActivity(userId, 'CGPA Data Reset', `CGPA academic history reset by Administrator (${adminName})`);

  return user;
}

export async function resetMultipleStudentsCgpa(userIds: string[], adminName: string = 'Administrator'): Promise<void> {
  for (const id of userIds) {
    await resetStudentCgpa(id, adminName);
  }
}

export async function resetAllStudentsCgpa(adminName: string = 'Administrator'): Promise<void> {
  const db = await getDB();
  const allUsers = await db.getAll('users');
  for (const u of allUsers) {
    if (u.role === 'student' || !u.role) {
      await resetStudentCgpa(u.id, adminName);
    }
  }
}

export async function resetCampusLeaderboard(adminName: string = 'Administrator'): Promise<void> {
  const db = await getDB();
  const users = await db.getAll('users');
  for (const u of users) {
    if (u.role === 'student' || !u.role) {
      u.points = 0;
      u.experience = 0;
      u.level = 1;
      u.streakDays = 0;
      u.quizzesCompleted = 0;
      u.quizAccuracy = 0;
      u.totalUploads = 0;
      u.complaintsFiled = 0;
      u.careerDocsGenerated = 0;
      u.navigatorSearches = 0;
      u.rank = 'Beginner';
      await db.put('users', u);
    }
  }
  const currentUser = await db.get('userProfile', 'current');
  if (currentUser && (currentUser.role === 'student' || !currentUser.role)) {
    currentUser.points = 0;
    currentUser.experience = 0;
    currentUser.level = 1;
    currentUser.streakDays = 0;
    currentUser.quizzesCompleted = 0;
    currentUser.rank = 'Beginner';
    await db.put('userProfile', currentUser, 'current');
  }
  await addSystemLog('LEADERBOARD_RESET', 'Campus Leaderboard reset to zero for all students.');
}

export async function resetStudentAllStats(userId: string, adminName: string = 'Administrator'): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (!user) return null;

  user.points = 0;
  user.experience = 0;
  user.level = 1;
  user.streakDays = 0;
  user.quizzesCompleted = 0;
  user.quizzesAttempted = 0;
  user.quizCorrectAnswers = 0;
  user.quizWrongAnswers = 0;
  user.quizAccuracy = 0;
  user.highestQuizScore = 0;
  user.lowestQuizScore = 0;
  user.totalUploads = 0;
  user.pdfStudiedCount = 0;
  user.studySessionsCount = 0;
  user.complaintsFiled = 0;
  user.complaintsResolved = 0;
  user.complaintsPending = 0;
  user.careerDocsGenerated = 0;
  user.coverLettersGenerated = 0;
  user.roadmapsViewed = 0;
  user.therapySessionsCount = 0;
  user.cgpaSessions = 0;
  user.buildingsVisitedCount = 0;
  user.directionsRequestedCount = 0;
  user.mapInteractionsCount = 0;
  user.cgpa = 0.0;
  user.targetCgpa = 0.0;
  user.completedCredits = 0;
  user.remainingCredits = 120;
  user.completedSemesters = 0;
  user.completedCoursesCount = 0;
  user.totalCreditUnits = 0;
  user.totalGradePoints = 0;
  user.cgpaHistory = [];
  user.academicProgress = [];
  user.unlockedBadges = [];
  user.rank = 'Beginner';

  await db.put('users', user);

  const currentUser = await db.get('userProfile', 'current');
  if (currentUser && currentUser.id === userId) {
    await db.put('userProfile', user, 'current');
  }

  await addSystemLog('STUDENT_STATS_RESET', `Full statistics & progress reset to ZERO for ${user.name} (${user.regNumber}) by ${adminName}`, adminName);
  await recordUserActivity(userId, 'Account Reset', `All academic and activity progress reset to Day One state by Administrator`);

  return user;
}

// Admin Progress Management Functions
export async function adjustStudentPoints(
  userId: string,
  pointsDelta: number,
  reason: string,
  adminName: string = 'Administrator'
): Promise<UserProfile | null> {
  const actionText = pointsDelta >= 0 ? `Awarded +${pointsDelta} Points` : `Deducted ${Math.abs(pointsDelta)} Points`;
  const updated = await recordUserActivity(
    userId,
    `Admin Point Adjustment`,
    `${actionText} by ${adminName}. Reason: ${reason}`,
    {},
    pointsDelta,
    0
  );

  if (updated) {
    await addSystemLog('POINTS_ADJUSTMENT', `${actionText} for ${updated.name} (${updated.regNumber}) by ${adminName}. Reason: ${reason}`, adminName);
  }
  return updated;
}

export async function awardStudentBadge(
  userId: string,
  badgeName: string,
  adminName: string = 'Administrator'
): Promise<UserProfile | null> {
  const db = await getDB();
  const user = await db.get('users', userId);
  if (!user) return null;

  const currentBadges = new Set(user.unlockedBadges || []);
  currentBadges.add(badgeName);

  const updated = await recordUserActivity(
    userId,
    `Badge Awarded`,
    `Received badge "${badgeName}" from Administrator (${adminName})`,
    { unlockedBadges: Array.from(currentBadges) },
    25,
    50
  );

  if (updated) {
    await addSystemLog('BADGE_AWARDED', `Badge "${badgeName}" awarded to ${updated.name} by ${adminName}`, adminName);
  }
  return updated;
}

// Automatic Progress Tracking Helper
export async function incrementUserStat(
  userId: string,
  statKey: keyof UserProfile,
  amount: number = 1,
  bonusPoints: number = 0
): Promise<UserProfile> {
  const db = await getDB();
  let user = await db.get('users', userId);

  if (!user) {
    user = await getUserProfile();
  }

  if (user) {
    const currentValue = (user[statKey] as number) || 0;
    const updatedValue = currentValue + amount;

    // Recalculate level & rank based on experience
    let newXp = user.experience + (statKey === 'quizzesCompleted' ? 100 : 25);
    let newLevel = Math.floor(newXp / 500) + 1;
    let newRank = 'Beginner';
    if (newLevel >= 10) newRank = 'Campus Legend';
    else if (newLevel >= 7) newRank = 'Master Scholar';
    else if (newLevel >= 4) newRank = 'Quizmaster';
    else if (newLevel >= 2) newRank = 'Scholar';

    const updatedUser: UserProfile = {
      ...user,
      [statKey]: updatedValue,
      points: (user.points || 0) + bonusPoints,
      experience: newXp,
      level: newLevel,
      rank: newRank
    };

    await db.put('users', updatedUser);

    const currentUser = await db.get('userProfile', 'current');
    if (currentUser && currentUser.id === user.id) {
      await db.put('userProfile', updatedUser, 'current');
    }

    return updatedUser;
  }

  return await getUserProfile();
}

export async function addRewardPoints(pointsToAdd: number): Promise<UserProfile> {
  const user = await getUserProfile();
  const updatedUser = {
    ...user,
    points: user.points + pointsToAdd,
    experience: user.experience + pointsToAdd
  };
  return await updateUserProfile(updatedUser);
}

// Lecture Notes & Quizzes Functions
export async function getAllLectureNotes(): Promise<LectureNote[]> {
  const db = await getDB();
  return await db.getAll('lectureNotes');
}

export async function saveLectureNote(note: LectureNote): Promise<void> {
  const db = await getDB();
  await db.put('lectureNotes', note);

  const currentUser = await getUserProfile();
  await incrementUserStat(currentUser.id, 'totalUploads', 1);
}

export async function saveQuizResult(result: QuizResult): Promise<void> {
  const db = await getDB();
  await db.put('quizResults', result);

  const user = await getUserProfile();
  const newQuizzesCount = user.quizzesCompleted + 1;
  const newPoints = user.points + result.pointsEarned;

  // Recalculate accuracy
  const allResults = await getAllQuizResults();
  const totalScorePct = allResults.reduce((acc, r) => acc + (r.score / r.totalQuestions) * 100, 0);
  const avgAccuracy = Math.round(totalScorePct / (allResults.length || 1));

  const updatedUser: UserProfile = {
    ...user,
    points: newPoints,
    quizzesCompleted: newQuizzesCount,
    quizAccuracy: avgAccuracy,
    streakDays: Math.max(user.streakDays, 1),
    experience: user.experience + 100
  };

  await updateUserProfile(updatedUser);
}

export async function getAllQuizResults(): Promise<QuizResult[]> {
  const db = await getDB();
  return await db.getAll('quizResults');
}

// Complaints Functions
export async function getAllComplaints(): Promise<ComplaintTicket[]> {
  const db = await getDB();
  const list = await db.getAll('complaints');
  return list.sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
}

export async function saveComplaintTicket(ticket: ComplaintTicket): Promise<void> {
  const db = await getDB();
  await db.put('complaints', ticket);

  const currentUser = await getUserProfile();
  await incrementUserStat(currentUser.id, 'complaintsFiled', 1);
  await addSystemLog('COMPLAINT_FILED', `Ticket #${ticket.id} filed: ${ticket.title}`, currentUser.regNumber);
}

export async function updateComplaintStatus(
  id: string,
  status: ComplaintTicket['status'],
  adminNotes?: string
): Promise<void> {
  const db = await getDB();
  const ticket = await db.get('complaints', id);
  if (ticket) {
    ticket.status = status;
    if (adminNotes) ticket.adminNotes = adminNotes;
    await db.put('complaints', ticket);
    await addSystemLog('COMPLAINT_UPDATED', `Ticket #${id} status updated to ${status}`);
  }
}

export async function toggleUpvoteComplaint(id: string): Promise<ComplaintTicket | null> {
  const db = await getDB();
  const ticket = await db.get('complaints', id);
  if (ticket) {
    ticket.hasUpvoted = !ticket.hasUpvoted;
    ticket.upvotes += ticket.hasUpvoted ? 1 : -1;
    await db.put('complaints', ticket);
    return ticket;
  }
  return null;
}

// CV & Career Functions
export async function getCVData(): Promise<CVData> {
  const db = await getDB();
  const cv = await db.get('cvData', 'current');
  return cv || INITIAL_CV;
}

export async function saveCVData(cv: CVData): Promise<void> {
  const db = await getDB();
  await db.put('cvData', cv, 'current');

  const currentUser = await getUserProfile();
  await incrementUserStat(currentUser.id, 'careerDocsGenerated', 1);
}

// Therapy Messages
export async function getTherapyMessages(): Promise<TherapyMessage[]> {
  const db = await getDB();
  const list = await db.getAll('therapyMessages');
  if (list.length === 0) {
    const welcome: TherapyMessage = {
      id: 'welcome-1',
      sender: 'ai',
      text: "Hello! I'm Therapy Talks AI on ABU Smart Campus Platform. How are you feeling about your academic workload or life on campus today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sentiment: 'encouraging'
    };
    await db.put('therapyMessages', welcome);
    return [welcome];
  }
  return list;
}

export async function saveTherapyMessage(msg: TherapyMessage): Promise<void> {
  const db = await getDB();
  await db.put('therapyMessages', msg);
}

// Perks / Rewards
export async function getRedeemedPerks(): Promise<RewardPerk[]> {
  const db = await getDB();
  return await db.getAll('redeemedPerks');
}

export async function redeemPerk(perk: RewardPerk): Promise<boolean> {
  const user = await getUserProfile();
  if (user.points < perk.pointsCost) return false;

  const db = await getDB();
  await db.put('redeemedPerks', { ...perk, redeemed: true });

  await updateUserProfile({
    ...user,
    points: user.points - perk.pointsCost
  });

  await addSystemLog('PERK_REDEEMED', `Redeemed perk: ${perk.title}`, user.regNumber);
  return true;
}

// Announcements
export async function getAnnouncements(): Promise<Announcement[]> {
  const db = await getDB();
  return await db.getAll('announcements');
}

export async function saveAnnouncement(ann: Announcement): Promise<void> {
  const db = await getDB();
  await db.put('announcements', ann);
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('announcements', id);
}

// System Logs
export async function getSystemLogs(): Promise<SystemLog[]> {
  const db = await getDB();
  const logs = await db.getAll('systemLogs');
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function addSystemLog(action: string, details: string, userRegNumber?: string): Promise<void> {
  const db = await getDB();
  const log: SystemLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    action,
    details,
    userRegNumber
  };
  await db.put('systemLogs', log);
}

// Database Backup & Restore
export async function exportDatabaseBackup(): Promise<string> {
  const db = await getDB();
  const backup = {
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    users: await db.getAll('users'),
    lectureNotes: await db.getAll('lectureNotes'),
    quizResults: await db.getAll('quizResults'),
    complaints: await db.getAll('complaints'),
    announcements: await db.getAll('announcements'),
    systemLogs: await db.getAll('systemLogs'),
    knowledgeBase: await db.getAll('knowledgeBase')
  };
  return JSON.stringify(backup, null, 2);
}

export async function importDatabaseBackup(jsonString: string): Promise<boolean> {
  try {
    const data = JSON.parse(jsonString);
    const db = await getDB();

    if (data.users && Array.isArray(data.users)) {
      for (const u of data.users) await db.put('users', u);
    }
    if (data.lectureNotes && Array.isArray(data.lectureNotes)) {
      for (const n of data.lectureNotes) await db.put('lectureNotes', n);
    }
    if (data.complaints && Array.isArray(data.complaints)) {
      for (const c of data.complaints) await db.put('complaints', c);
    }
    if (data.announcements && Array.isArray(data.announcements)) {
      for (const a of data.announcements) await db.put('announcements', a);
    }
    if (data.knowledgeBase && Array.isArray(data.knowledgeBase)) {
      for (const k of data.knowledgeBase) await db.put('knowledgeBase', k);
    }
    await addSystemLog('DATABASE_RESTORED', 'Database restored from JSON backup file.');
    return true;
  } catch (e) {
    console.error('Failed to import database backup:', e);
    return false;
  }
}

// Knowledge Base DB Functions
export async function getAllKnowledgeDocs(): Promise<KnowledgeDocument[]> {
  const db = await getDB();
  return db.getAll('knowledgeBase');
}

export async function getKnowledgeDocById(id: string): Promise<KnowledgeDocument | undefined> {
  const db = await getDB();
  return db.get('knowledgeBase', id);
}

export async function saveKnowledgeDoc(doc: KnowledgeDocument): Promise<KnowledgeDocument> {
  const db = await getDB();
  await db.put('knowledgeBase', doc);
  return doc;
}

export async function deleteKnowledgeDoc(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('knowledgeBase', id);
}

export async function resetKnowledgeBaseToPreset(): Promise<KnowledgeDocument[]> {
  const db = await getDB();
  await db.clear('knowledgeBase');
  for (const doc of INITIAL_ABU_KNOWLEDGE) {
    await db.put('knowledgeBase', doc);
  }
  return INITIAL_ABU_KNOWLEDGE;
}

export async function searchKnowledgeDocs(query: string): Promise<KnowledgeSearchResult[]> {
  const db = await getDB();
  const allDocs = await db.getAll('knowledgeBase');
  const cleanQuery = query.toLowerCase().trim();

  if (!cleanQuery) return [];

  const queryTerms = cleanQuery.split(/\s+/).filter(Boolean);
  const results: KnowledgeSearchResult[] = [];

  for (const doc of allDocs) {
    let matchCount = 0;
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const categoryLower = doc.category.toLowerCase();
    const keyTermsLower = doc.keyTerms.map((k) => k.toLowerCase());

    // Clean match bonuses
    if (titleLower.includes(cleanQuery)) matchCount += 15;
    if (categoryLower.includes(cleanQuery)) matchCount += 10;
    if (contentLower.includes(cleanQuery)) matchCount += 8;

    for (const term of queryTerms) {
      if (titleLower.includes(term)) matchCount += 5;
      if (categoryLower.includes(term)) matchCount += 4;
      if (keyTermsLower.some((k) => k.includes(term))) matchCount += 6;
      if (contentLower.includes(term)) matchCount += 2;
    }

    if (matchCount > 0) {
      let excerpt = doc.summary;
      const index = contentLower.indexOf(cleanQuery);
      if (index !== -1) {
        const start = Math.max(0, index - 50);
        const end = Math.min(doc.content.length, index + 150);
        excerpt = '...' + doc.content.slice(start, end) + '...';
      }

      results.push({
        document: doc,
        relevanceScore: matchCount,
        matchingExcerpt: excerpt
      });
    }
  }

  results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return results;
}


