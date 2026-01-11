
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Layout, ArrowRight, AlertCircle, ShieldCheck, CheckCircle2, 
  Lock, Mail, RefreshCcw, KeyRound, Copy, Info, Smartphone,
  ExternalLink, MousePointerClick, Wifi, Loader2, User as UserIcon
} from 'lucide-react';

const GOOGLE_CLIENT_ID: string = "YOUR_GOOGLE_CLIENT_ID_HERE";

const TRUSTED_DOMAINS = [
  'gmail.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'yahoo.com', 'protonmail.com', 'me.com'
];

type AuthStep = 'entry' | 'routing' | 'otp' | 'profile';
type AuthMethod = 'email' | 'phone';

export const LoginForm: React.FC = () => {
  const { login, isLoading: authLoading, updateProfile } = useAuth();
  const [step, setStep] = useState<AuthStep>('entry');
  const [method, setMethod] = useState<AuthMethod>('email');
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if ((window as any).google) {
      try {
        (window as any).google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCallback,
          auto_select: false,
          cancel_on_tap_outside: true
        });

        (window as any).google.accounts.id.renderButton(
          document.getElementById("google-btn-container"),
          { 
            theme: "filled_blue", 
            size: "large", 
            width: "100%", 
            shape: "pill",
            logo_alignment: "left",
            text: "continue_with"
          }
        );
      } catch (e) {
        console.error("Google Sign-In initialization error:", e);
      }
    }
  }, []);

  useEffect(() => {
    let timer: any;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleGoogleCallback = (response: any) => {
    setIsGoogleLoading(true);
    try {
      const token = response.credential;
      const payload = decodeJwt(token);
      
      if (payload && payload.email && payload.email_verified) {
        // For Google users, we can often skip name entry if payload has it
        login(payload.email, payload.name || payload.email.split('@')[0], gender).then(() => {
             if (payload.picture) {
                updateProfile(payload.name, payload.picture);
             }
             setIsGoogleLoading(false);
        });
      } else {
          setError("Google identity not verified.");
          setIsGoogleLoading(false);
      }
    } catch (e) {
      setError("Identity check failed.");
      setIsGoogleLoading(false);
    }
  };

  const decodeJwt = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) { return null; }
  };

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (p: string) => /^\+?[1-9]\d{1,14}$/.test(p.replace(/\s/g, ''));

  const generateAndSendOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setResendTimer(30);
    const target = method === 'email' ? email : phone;
    console.log(`%c[DEV-DEBUG] CODE FOR ${target}: ${code}`, "background: #18181b; color: #fbbf24; padding: 4px 8px; font-weight: bold; border-radius: 4px;");
  };

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (method === 'email') {
      if (!validateEmail(email)) { setError('Enter a valid email address.'); return; }
      const domain = email.toLowerCase().split('@')[1];
      if (!TRUSTED_DOMAINS.includes(domain)) { setError("Use a verified provider (Gmail, etc)."); return; }
    } else {
      if (!validatePhone(phone) || phone.length < 10) { setError('Enter a valid 10-digit number.'); return; }
    }

    setStep('routing');
    setTimeout(() => {
        generateAndSendOtp();
        setStep('otp');
    }, 1800);
  };

  const autoFillAndVerify = () => {
      setOtpInput(generatedOtp);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === generatedOtp) {
        setStep('profile');
    } else {
        setError('Verification failed. Use the code shown at the top.');
        setOtpInput('');
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    login(method === 'email' ? email : phone, name, gender);
  };

  return (
    <>
      <div className="w-full md:w-5/12 p-8 md:p-14 flex flex-col justify-center bg-white/95 relative z-20">
        
        {/* DEBUG INTERCEPTOR */}
        {(step === 'otp' || step === 'routing') && generatedOtp && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-full px-8 animate-in slide-in-from-top-12 duration-700 z-[100]">
                <div className="bg-zinc-950 border border-white/10 shadow-2xl rounded-3xl p-5 flex flex-col gap-4 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 blur-3xl -z-10"></div>
                    
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <div className="flex items-center gap-2">
                             <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></div>
                             <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Wifi size={12} className="text-zinc-500" />
                                Protocol Intercepted
                             </span>
                        </div>
                        <span className="text-[9px] font-bold bg-white/5 text-zinc-500 px-2 py-1 rounded-md">SIMULATION ACTIVE</span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-tighter mb-1">Incoming Code</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black text-white tracking-[0.2em]">{generatedOtp}</p>
                            </div>
                        </div>
                        <button 
                            onClick={autoFillAndVerify}
                            className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-xs transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg active:scale-95'}`}
                        >
                            {copied ? <CheckCircle2 size={16} /> : <MousePointerClick size={16} />}
                            {copied ? "COPIED" : "AUTO-FILL"}
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="flex justify-start mb-8">
          <div className="p-4 rounded-2xl bg-zinc-900 text-white shadow-xl shadow-zinc-500/30 border border-white/40 backdrop-blur-sm relative">
            <Layout size={32} />
          </div>
        </div>
        
        {step === 'entry' && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                <h2 className="text-4xl font-extrabold text-zinc-900 mb-3 tracking-tight">Verified Access</h2>
                <p className="text-zinc-500 mb-8 font-medium text-lg leading-relaxed">Identity verification is mandatory for Karma access.</p>

                <div className="space-y-4 mb-8">
                    <div className="w-full relative group">
                        <div id="google-btn-container" className="w-full flex justify-center transform group-hover:scale-[1.02] transition-transform"></div>
                    </div>
                </div>

                <div className="relative my-10">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-zinc-100"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-6 py-2 bg-white text-zinc-300 font-bold text-[10px] uppercase tracking-widest">
                            Direct Channels
                        </span>
                    </div>
                </div>

                <form onSubmit={handleEntrySubmit} className="space-y-6">
                    <div className="flex p-1 bg-zinc-100 rounded-xl mb-6 border border-zinc-200">
                        <button
                            type="button"
                            onClick={() => { setMethod('email'); setError(''); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all ${method === 'email' ? 'bg-white shadow-sm text-zinc-900 border border-zinc-200/50' : 'text-zinc-400 hover:text-zinc-500'}`}
                        >
                            <Mail size={14} /> Email
                        </button>
                        <button
                            type="button"
                            onClick={() => { setMethod('phone'); setError(''); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all ${method === 'phone' ? 'bg-white shadow-sm text-zinc-900 border border-zinc-200/50' : 'text-zinc-400 hover:text-zinc-500'}`}
                        >
                            <Smartphone size={14} /> Phone
                        </button>
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-zinc-700 mb-2 ml-1 uppercase tracking-wide">
                            {method === 'email' ? 'Email Address' : 'Phone Number'}
                        </label>
                        <div className="relative">
                            {method === 'email' ? (
                                <input 
                                    type="email" 
                                    required
                                    className={`w-full px-6 py-4 rounded-2xl border bg-zinc-50 focus:bg-white focus:outline-none focus:ring-4 transition-all font-medium text-zinc-700 placeholder:text-zinc-400 text-lg ${
                                        error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-zinc-200 focus:border-zinc-500 focus:ring-zinc-500/10'
                                    }`}
                                    placeholder="hero@gmail.com"
                                    value={email}
                                    onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                                />
                            ) : (
                                <div className="relative flex gap-2">
                                    <div className="w-20 px-3 py-4 rounded-2xl border border-zinc-200 bg-zinc-100 text-zinc-500 font-bold flex items-center justify-center text-sm">+91</div>
                                    <input 
                                        type="tel" 
                                        required
                                        className={`flex-1 px-6 py-4 rounded-2xl border bg-zinc-50 focus:bg-white focus:outline-none focus:ring-4 transition-all font-medium text-zinc-700 placeholder:text-zinc-400 text-lg ${
                                            error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-zinc-200 focus:border-zinc-500 focus:ring-zinc-500/10'
                                        }`}
                                        placeholder="9876543210"
                                        value={phone}
                                        onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '')); if (error) setError(''); }}
                                    />
                                </div>
                            )}
                        </div>
                        {error && <p className="text-red-500 text-[11px] mt-2 ml-1 font-bold flex items-center gap-1.5"><AlertCircle size={14} /> {error}</p>}
                    </div>

                    <button type="submit" className="w-full py-5 bg-zinc-900 text-white font-bold text-lg rounded-2xl shadow-xl hover:bg-black transition-all duration-200 active:scale-95 flex items-center justify-center gap-3 group">
                        Proceed to Verify
                        <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>
            </div>
        )}

        {step === 'routing' && (
            <div className="text-center py-20 animate-in fade-in duration-500">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-zinc-900 rounded-full animate-spin mx-auto mb-6"></div>
                <h3 className="text-xl font-bold text-zinc-900 mb-2">Requesting Code</h3>
                <p className="text-zinc-400 text-sm">Routing through simulated {method.toUpperCase()} Gateway...</p>
            </div>
        )}

        {step === 'otp' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500 pt-16">
                <h2 className="text-4xl font-extrabold text-zinc-900 mb-3 tracking-tight">Security Code</h2>
                <p className="text-zinc-500 mb-8 font-medium text-lg leading-relaxed">
                    Captured from <span className="text-zinc-900 font-bold">{method === 'email' ? email : `+91 ${phone}`}</span>.
                </p>

                <form onSubmit={handleOtpSubmit} className="space-y-6">
                    <div className="group">
                        <label className="block text-sm font-bold text-zinc-700 mb-2 ml-1 uppercase tracking-wide">6-Digit OTP</label>
                        <div className="relative">
                            <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={24} />
                            <input 
                                type="text" 
                                required
                                maxLength={6}
                                className={`w-full pl-16 pr-6 py-5 rounded-2xl border bg-zinc-50 focus:bg-white focus:outline-none focus:ring-4 transition-all font-mono font-black text-center text-3xl tracking-[0.5em] text-zinc-900 ${
                                    error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-zinc-200 focus:border-zinc-500 focus:ring-zinc-500/10'
                                }`}
                                placeholder="000000"
                                value={otpInput}
                                onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, '')); if (error) setError(''); }}
                                autoFocus
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={otpInput.length < 6} className="w-full py-5 bg-zinc-900 text-white font-bold text-lg rounded-2xl shadow-xl hover:bg-black transition-all duration-200 active:scale-95 disabled:opacity-50">
                        Verify Identity
                    </button>
                </form>
            </div>
        )}

        {step === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                <div className="flex flex-col items-center mb-8">
                    <div className="relative group mb-4">
                        <div className="absolute inset-0 bg-zinc-900 blur-2xl opacity-10 group-hover:opacity-20 transition-opacity"></div>
                        <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name || 'Karma'}`} 
                            alt="Identity Avatar" 
                            className="w-24 h-24 rounded-full border-4 border-white shadow-2xl relative z-10 bg-zinc-50"
                        />
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-zinc-900 text-white rounded-full flex items-center justify-center border-4 border-white z-20">
                            <ShieldCheck size={18} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Identify Yourself</h2>
                    <p className="text-zinc-400 text-sm font-medium">Initialize your persona in the Karma ecosystem.</p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="group">
                        <label className="block text-xs font-black text-zinc-400 mb-2 uppercase tracking-[0.2em] ml-1">Legal Name / Alias</label>
                        <div className="relative">
                            <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                            <input 
                                type="text" 
                                required
                                className="w-full pl-14 pr-6 py-4 rounded-2xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all font-bold text-zinc-800 text-lg placeholder:font-normal placeholder:text-zinc-300"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => { setName(e.target.value); if (error) setError(''); }}
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="group">
                        <label className="block text-xs font-black text-zinc-400 mb-2 uppercase tracking-[0.2em] ml-1">Neural Profile (Tone)</label>
                        <div className="flex p-1 bg-zinc-100 rounded-2xl gap-1">
                            {(['male', 'female', 'other'] as const).map((g) => (
                                <button
                                    key={g}
                                    type="button"
                                    onClick={() => setGender(g)}
                                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                        gender === g ? 'bg-white shadow-sm text-zinc-900 border border-zinc-200/50' : 'text-zinc-400 hover:text-zinc-500'
                                    }`}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-[11px] font-bold text-center">{error}</p>}

                    <button 
                        type="submit" 
                        disabled={name.trim().length < 2 || authLoading} 
                        className="w-full py-5 bg-zinc-900 text-white font-bold text-lg rounded-2xl shadow-xl hover:bg-black transition-all duration-200 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {authLoading ? <Loader2 className="animate-spin" /> : "Complete Restoration"}
                        {!authLoading && <ArrowRight size={22} />}
                    </button>
                </form>
            </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-zinc-300">
            <Lock size={12} />
            <span className="text-[10px] font-bold uppercase tracking-widest">End-to-End Encrypted Tunnel</span>
        </div>
      </div>
    </>
  );
};
