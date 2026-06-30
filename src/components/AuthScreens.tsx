import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Sparkles, KeyRound, UserCheck, AlertCircle, RefreshCw, ShieldCheck, ArrowRight } from 'lucide-react';
import { sha256 } from '../utils/crypto';

interface AuthScreensProps {
  doctorName: string;
  logoUrl: string;
  onAuthenticated: () => void;
}

type AuthMode = 'splash' | 'login' | 'recovery' | 'reset-password';

export default function AuthScreens({ doctorName, logoUrl, onAuthenticated }: AuthScreensProps) {
  const [mode, setMode] = useState<AuthMode>('splash');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Recovery State
  const [quiz1, setQuiz1] = useState('');
  const [quiz2, setQuiz2] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  // Splash screen status cycles
  const [splashStatus, setSplashStatus] = useState('Initializing Better Living local runtime...');
  const [splashProgress, setSplashProgress] = useState(10);

  // Initialize Default Password Hash in the inbuilt database (localStorage)
  useEffect(() => {
    const existingHash = localStorage.getItem('bl_pw_hash');
    if (!existingHash) {
      // 3Angels_Message hashed is stored as the initial password
      const initialHash = sha256('3Angels_Message');
      localStorage.setItem('bl_pw_hash', initialHash);
      console.log('Inbuilt database: Initialized default system credentials safely.');
    }
  }, []);

  // Keyboard shortcut listener for Ctrl+Alt+R to go to recovery page
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Catch Ctrl+Alt+R (case insensitive)
      if (e.ctrlKey && e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        setMode('recovery');
        setErrorMsg(null);
        setQuiz1('');
        setQuiz2('');
        console.log('Secret shortcut triggered: Navigating to recovery page.');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Splash Screen automatic progression
  useEffect(() => {
    if (mode !== 'splash') return;

    const statuses = [
      { text: 'Loading clinical models...', time: 600, progress: 35 },
      { text: 'Securing medical database (locally hashed)...', time: 1300, progress: 65 },
      { text: 'Starting sanitarium dashboard & herbal inventory...', time: 2000, progress: 90 },
      { text: 'Ready!', time: 2600, progress: 100 }
    ];

    const timeouts = statuses.map((item) => {
      return setTimeout(() => {
        setSplashStatus(item.text);
        setSplashProgress(item.progress);
        if (item.progress === 100) {
          // Transition to password login
          setTimeout(() => {
            setMode('login');
          }, 400);
        }
      }, item.time);
    });

    return () => timeouts.forEach(clearTimeout);
  }, [mode]);

  // Handle Login submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!password) {
      setErrorMsg('Please enter your access password.');
      return;
    }

    const enteredHash = sha256(password);
    const storedHash = localStorage.getItem('bl_pw_hash');

    if (enteredHash === storedHash) {
      // Authenticated!
      onAuthenticated();
    } else {
      setErrorMsg('Incorrect credentials. Please try again. (Hint: Press Ctrl+Alt+R for Recovery Page)');
    }
  };

  // Handle Recovery verification
  const handleRecoveryVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Strict validation
    const cleanQuiz1 = quiz1.trim();
    const cleanQuiz2 = quiz2.trim();

    const isQuiz1Correct = cleanQuiz1 === '6550007';
    const isQuiz2Correct = cleanQuiz2.toLowerCase() === 'enock omato';

    if (isQuiz1Correct && isQuiz2Correct) {
      setMode('reset-password');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setErrorMsg('Recovery security answers are incorrect. Please verify your answers.');
    }
  };

  // Handle Password Reset submission
  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('The new password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    // Save hashed password in local storage (inbuilt database)
    const newHash = sha256(newPassword);
    localStorage.setItem('bl_pw_hash', newHash);

    // Back to login screen
    setErrorMsg(null);
    setPassword('');
    setMode('login');
    alert('Password updated successfully! Please log in with your new password.');
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-slate-900 relative overflow-hidden select-none font-sans text-slate-100">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-emerald-700/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 -right-40 w-96 h-96 bg-teal-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Modern Card Frame */}
      <div className="w-full max-w-md mx-4 bg-slate-950/85 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-md p-8 relative z-10">
        
        {/* ========================================================
            1. SPLASH SCREEN
            ======================================================== */}
        {mode === 'splash' && (
          <div className="flex flex-col items-center justify-center py-10 space-y-8 animate-fade-in text-center">
            {/* Elegant App Logo */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden shadow-2xl border-2 border-emerald-500 bg-white flex items-center justify-center p-0.5 transform scale-105 duration-1000 animate-pulse">
                <img src={logoUrl} className="w-full h-full object-cover rounded-full" alt="Better Living" />
              </div>
              <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider shadow-md">
                v1.0
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-black tracking-tight text-emerald-400">Better Living Sanitarium</h1>
              <p className="text-xs text-slate-400 font-mono uppercase tracking-widest">Medical Management Console</p>
            </div>

            {/* Doctor Welcome greeting */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-5 py-3.5 w-full max-w-xs space-y-1">
              <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Welcome Physician</p>
              <h2 className="text-base font-extrabold tracking-tight text-slate-200">{doctorName}</h2>
            </div>

            {/* Progress indicator */}
            <div className="w-full space-y-2 max-w-xs">
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${splashProgress}%` }}
                ></div>
              </div>
              <p className="text-[10px] font-mono text-emerald-400/90 tracking-wide text-center truncate">{splashStatus}</p>
            </div>

            <button 
              onClick={() => setMode('login')}
              className="text-[10px] text-slate-500 hover:text-slate-300 font-semibold uppercase tracking-wider transition-all duration-200"
            >
              Skip Intro &rarr;
            </button>
          </div>
        )}

        {/* ========================================================
            2. PASSOWORD LOCK SCREEN
            ======================================================== */}
        {mode === 'login' && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg border border-emerald-500/30 bg-slate-900/40 p-0.5">
                <img src={logoUrl} className="w-full h-full object-cover rounded-full" alt="Better Living" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-100">Better Living Sanitarium</h2>
                <p className="text-xs text-emerald-400 font-bold mt-0.5">Welcome Back, {doctorName}</p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Access Key Code</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter system password"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-500 focus:outline-none transition-all duration-200 font-mono"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2 text-[11px] text-red-300 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all duration-200 shadow-md hover:shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Unlock Physician Console</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
              </button>
            </form>

            <div className="pt-4 border-t border-slate-900 flex flex-col items-center space-y-2">
              <p className="text-[10px] text-slate-500 text-center leading-relaxed">
                Forgot password? Press <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-300 font-mono font-bold text-[9px]">Ctrl + Alt + R</kbd> to access the secure Recovery Page.
              </p>
              <button
                onClick={() => setMode('recovery')}
                className="text-[10px] text-emerald-500/80 hover:text-emerald-400 font-semibold uppercase tracking-wider transition-colors duration-150 cursor-pointer"
              >
                Or click here for recovery
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            3. RECOVERY PAGE
            ======================================================== */}
        {mode === 'recovery' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-900">
              <div className="w-10 h-10 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center border border-emerald-900">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black tracking-tight text-slate-200 uppercase">System Security Recovery</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Verify physician credentials</p>
              </div>
            </div>

            <form onSubmit={handleRecoveryVerify} className="space-y-4">
              {/* Question 1: Visible Quiz Label, typed input visible */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide block">
                  QUIZ: What is your ID number
                </label>
                <input
                  type="text"
                  value={quiz1}
                  onChange={(e) => setQuiz1(e.target.value)}
                  placeholder="Type ID number here"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-600 font-mono tracking-wider"
                  autoFocus
                  required
                />
              </div>

              {/* Question 2: Visible Quiz Label, typed input visible */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide block">
                  QUIZ: Who is your Software Developer
                </label>
                <input
                  type="text"
                  value={quiz2}
                  onChange={(e) => setQuiz2(e.target.value)}
                  placeholder="Type developer's name here"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-600 font-sans tracking-wide"
                  required
                />
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2 text-[11px] text-red-300 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
                >
                  Verify Quiz
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================
            4. RESET PASSWORD PAGE
            ======================================================== */}
        {mode === 'reset-password' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-900">
              <div className="w-10 h-10 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center border border-emerald-900">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black tracking-tight text-slate-200 uppercase">Set New Password</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Updates Local Inbuilt Database</p>
              </div>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-500 font-mono"
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Confirm New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-500 font-mono"
                    required
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2 text-[11px] text-red-300 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all duration-200 shadow-md"
              >
                Save Password & Log In
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
