import React, { useState } from 'react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Wrench,
  GraduationCap,
  ArrowRight,
  Shield,
  Clock,
  UserPlus
} from 'lucide-react';
import { UserProfile } from '../types';
import {
  registerStudent,
  registerStaff,
  loginUser,
  activateVerifiedAdminSession
} from '../services/db';
import {
  fetchAdminAuthStatus,
  loginAdminOnServer,
  setupInitialAdminPassword
} from '../services/authSession';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  defaultTab?: 'login' | 'register' | 'admin' | 'maint';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  defaultTab = 'register'
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'admin' | 'maint'>(defaultTab);

  React.useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
    }
  }, [isOpen, defaultTab]);
  
  // Registration State
  const [regName, setRegName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  
  // Login State
  const [loginRegNumber, setLoginRegNumber] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Admin Login / First-Run Setup State
  const [adminRegNumber, setAdminRegNumber] = useState('CEM-Admin1');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminSetupRequired, setAdminSetupRequired] = useState<boolean | null>(null);
  const [adminEnvConfigured, setAdminEnvConfigured] = useState<boolean>(false);

  React.useEffect(() => {
    if (!isOpen || tab !== 'admin') return;
    let active = true;
    fetchAdminAuthStatus()
      .then((status) => {
        if (!active) return;
        setAdminSetupRequired(status.setupRequired);
        setAdminEnvConfigured(status.envConfigured);
      })
      .catch(() => {
        if (!active) return;
        setAdminSetupRequired(null);
      });
    return () => {
      active = false;
    };
  }, [isOpen, tab]);

  // Staff State
  const [staffMode, setStaffMode] = useState<'register' | 'login'>('register');
  const [staffName, setStaffName] = useState('');
  const [staffRegNumber, setStaffRegNumber] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffConfirmPassword, setStaffConfirmPassword] = useState('');

  // Error & Loading States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  // Password validation rules
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-[#2A2E35]' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (/[A-Za-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (pass.length >= 10 && /[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score, label: 'Weak (Min 6 chars + letters/numbers)', color: 'bg-red-500' };
    if (score === 2) return { score, label: 'Medium', color: 'bg-amber-500' };
    if (score >= 3) return { score, label: 'Strong', color: 'bg-emerald-500' };
    return { score: 0, label: 'Weak', color: 'bg-red-500' };
  };

  const passStrength = getPasswordStrength(regPassword);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName.trim()) {
      setErrorMsg('Full Name is required.');
      return;
    }

    const cleanReg = regNumber.trim().toUpperCase();
    if (!cleanReg) {
      setErrorMsg('University Registration Number is required.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (!/[A-Za-z]/.test(regPassword) || !/[0-9]/.test(regPassword)) {
      setErrorMsg('Password must contain both letters and numbers.');
      return;
    }

    if (/\s/.test(regPassword)) {
      setErrorMsg('Password cannot contain spaces.');
      return;
    }

    try {
      setIsLoading(true);
      const newUser = await registerStudent(regName, cleanReg, regPassword);
      setSuccessMsg('Student account created! Initializing zero-progress profile...');
      setTimeout(() => {
        onLoginSuccess(newUser);
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStaffRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!staffName.trim()) {
      setErrorMsg('Full Name is required.');
      return;
    }

    const cleanId = staffRegNumber.trim().toUpperCase();
    if (!cleanId) {
      setErrorMsg('Staff ID Number is required.');
      return;
    }

    if (staffPassword !== staffConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (staffPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    try {
      setIsLoading(true);
      await registerStaff(staffName, cleanId, staffPassword);
      setSuccessMsg('Staff registration submitted! Status: Pending Approval. An Administrator must approve your account before you can log in.');
      setStaffMode('login');
    } catch (err: any) {
      setErrorMsg(err.message || 'Staff registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginRegNumber.trim() || !loginPassword) {
      setErrorMsg('Please enter both Registration Number and Password.');
      return;
    }

    try {
      setIsLoading(true);
      const user = await loginUser(loginRegNumber, loginPassword);
      setSuccessMsg(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        onLoginSuccess(user);
        onClose();
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (adminPassword.length < 8) {
      setErrorMsg('Administrator password must be at least 8 characters.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setErrorMsg('Administrator passwords do not match.');
      return;
    }
    try {
      setIsLoading(true);
      const { user: serverAdmin } = await setupInitialAdminPassword(adminRegNumber, adminPassword);
      const localProfile = await activateVerifiedAdminSession(serverAdmin);
      setAdminSetupRequired(false);
      setSuccessMsg(`Administrator password configured and verified: ${localProfile.name}`);
      setTimeout(() => {
        onLoginSuccess(localProfile);
        onClose();
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Administrator setup failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      setIsLoading(true);
      const { user: serverAdmin } = await loginAdminOnServer(adminRegNumber, adminPassword);
      const localProfile = await activateVerifiedAdminSession(serverAdmin);
      setSuccessMsg(`Administrator Access Granted: ${localProfile.name}`);
      setTimeout(() => {
        onLoginSuccess(localProfile);
        onClose();
      }, 800);
    } catch (err: any) {
      if (err?.message?.toLowerCase().includes('not configured')) {
        setAdminSetupRequired(true);
      }
      setErrorMsg(err.message || 'Admin login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaintLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      setIsLoading(true);
      const user = await loginUser(staffRegNumber, staffPassword);
      setSuccessMsg(`Staff Access Granted: ${user.name}`);
      setTimeout(() => {
        onLoginSuccess(user);
        onClose();
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Staff login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-[#141821] border border-[#2A2E35] rounded-[24px] shadow-2xl overflow-hidden text-white relative">
        {/* Header */}
        <div className="p-6 bg-[#0B0D11] border-b border-[#2A2E35] text-center relative">
          <div className="w-12 h-12 bg-[#F5C518] rounded-2xl mx-auto flex items-center justify-center text-[#0B0D11] font-black text-2xl shadow-lg shadow-[#F5C518]/20 mb-3">
            CE
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            Campus <span className="text-[#F5C518]">Ecosystem</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-1 font-mono uppercase tracking-widest">
            campus-ecosystem.abu • Authentic Portal
          </p>

          {/* Navigation Role Tabs */}
          <div className="grid grid-cols-4 gap-1 mt-5 bg-[#141821] p-1 rounded-xl border border-[#2A2E35]">
            <button
              onClick={() => { setTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                tab === 'register' ? 'bg-[#F5C518] text-[#0B0D11] shadow' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>

            <button
              onClick={() => { setTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                tab === 'login' ? 'bg-[#F5C518] text-[#0B0D11] shadow' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>

            <button
              onClick={() => { setTab('admin'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                tab === 'admin' ? 'bg-purple-500 text-white shadow' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>

            <button
              onClick={() => { setTab('maint'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                tab === 'maint' ? 'bg-amber-500 text-white shadow' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Staff</span>
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        <div className="p-6 pt-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Student Registration Form */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ibrahim Abubakar"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. U22CS1045 or ABU/CSC/22/1045"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm font-mono text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                />
                <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">Must be unique to your university record.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    placeholder="Min 6 characters (Letters & Numbers)"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl pl-3.5 pr-10 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-2.5 text-[#9CA3AF] hover:text-white"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Strength Meter */}
                {regPassword && (
                  <div className="mt-1.5 space-y-1">
                    <div className="h-1.5 w-full bg-[#0B0D11] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${passStrength.color}`}
                        style={{ width: `${(passStrength.score / 3) * 100}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[#9CA3AF]">
                      Strength: <span className="font-bold text-white">{passStrength.label}</span>
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  placeholder="Repeat password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                />
              </div>

              <div className="p-3 bg-[#0B0D11] rounded-xl border border-[#2A2E35] text-[11px] text-[#9CA3AF] space-y-1">
                <div className="font-bold text-[#F5C518] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Fresh Student Initialization
                </div>
                <p>New profiles automatically start with 0 Points, Level 1, 0 Streak, 0% Quiz accuracy & zero historical records.</p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-sm transition-all shadow-lg shadow-[#F5C518]/20 flex items-center justify-center gap-2"
              >
                <span>{isLoading ? 'Creating Account...' : 'Complete Student Registration'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#9CA3AF] text-center pt-1">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className="text-[#F5C518] font-bold hover:underline"
                >
                  Log in here
                </button>
              </p>
            </form>
          )}

          {/* Student Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                  Registration Number
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. U22CS1045 or ABU/CSC/22/1045"
                    value={loginRegNumber}
                    onChange={(e) => setLoginRegNumber(e.target.value.toUpperCase())}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#F5C518]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-3 text-[#9CA3AF] hover:text-white"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-sm transition-all shadow-lg shadow-[#F5C518]/20 flex items-center justify-center gap-2"
              >
                <span>{isLoading ? 'Authenticating...' : 'Login to Student Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#9CA3AF] text-center pt-2">
                Don't have a student account?{' '}
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className="text-[#F5C518] font-bold hover:underline"
                >
                  Register here
                </button>
              </p>
            </form>
          )}

          {/* System Admin Login / One-Time Setup */}
          {tab === 'admin' && (
            adminSetupRequired ? (
              <form onSubmit={handleAdminSetup} className="space-y-4">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                  <strong>First-Run Admin Setup:</strong> No server <code className="text-[#F5C518]">ADMIN_PASSCODE</code> is configured yet. Create your administrator password below to lock this bootstrap route (hashed server-side with scrypt). For production, set <code className="text-[#F5C518]">ADMIN_PASSCODE</code> in Settings → Secrets.
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                    Admin ID
                  </label>
                  <select
                    value={adminRegNumber}
                    onChange={(e) => setAdminRegNumber(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="CEM-Admin1">CEM-Admin1</option>
                    <option value="CEM-Admin2">CEM-Admin2</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                    New Admin Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Choose a strong password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                    Confirm Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Repeat password"
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>{isLoading ? 'Setting Up...' : 'Claim & Enter Admin Dashboard'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
                  System Administrator Portal • Verified on the server via Bearer session token
                  {adminEnvConfigured ? ' (ADMIN_PASSCODE active).' : '.'}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                    Admin ID / Registration Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CEM-Admin1 or CEM-Admin2"
                    value={adminRegNumber}
                    onChange={(e) => setAdminRegNumber(e.target.value.toUpperCase())}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white placeholder-[#9CA3AF] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter administrator password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>{isLoading ? 'Authenticating...' : 'Enter Administrator Dashboard'}</span>
                </button>
              </form>
            )
          )}

          {/* Maintenance / Staff Portal */}
          {tab === 'maint' && (
            <div className="space-y-4">
              <div className="flex bg-[#0B0D11] p-1 rounded-xl border border-[#2A2E35]">
                <button
                  type="button"
                  onClick={() => { setStaffMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    staffMode === 'register' ? 'bg-amber-500 text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Register Staff Account
                </button>
                <button
                  type="button"
                  onClick={() => { setStaffMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    staffMode === 'login' ? 'bg-amber-500 text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Staff Login
                </button>
              </div>

              {staffMode === 'register' ? (
                <form onSubmit={handleStaffRegister} className="space-y-3.5">
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Staff accounts require Administrator approval before first login.</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                      Staff Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Engr. Mohammed Sani"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                      Staff ID Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ABU-STF-9902"
                      value={staffRegNumber}
                      onChange={(e) => setStaffRegNumber(e.target.value.toUpperCase())}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm font-mono text-white placeholder-[#9CA3AF] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Min 6 characters"
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Repeat password"
                      value={staffConfirmPassword}
                      onChange={(e) => setStaffConfirmPassword(e.target.value)}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>{isLoading ? 'Submitting...' : 'Register Staff Account (Pending Approval)'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleMaintLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                      Staff ID Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ABU-STF-9902"
                      value={staffRegNumber}
                      onChange={(e) => setStaffRegNumber(e.target.value.toUpperCase())}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#9CA3AF] uppercase tracking-wider mb-1.5">
                      Staff Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>{isLoading ? 'Authenticating...' : 'Enter Maintenance Portal'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
