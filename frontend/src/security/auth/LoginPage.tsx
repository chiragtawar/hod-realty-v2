import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, User, Lock, Mail, Smartphone, Eye, EyeOff, ShieldCheck, ArrowRight, RefreshCw, AlertCircle, KeyRound, CheckCircle2, MessageSquare } from 'lucide-react';
import { authApi } from '@/security/auth/authApi';
import { InstallAppCard } from '@/shared/components/InstallAppCard';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as any)?.from?.pathname as string | undefined;
  const fromSearch = ((location.state as any)?.from?.search as string | undefined) || '';

  // Portal switch: OWNER vs TENANT
  const [portalType, setPortalType] = useState<'OWNER' | 'TENANT'>('OWNER');

  // Auth Method: PASSWORD vs OTP
  const [authMethod, setAuthMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');

  // Input states
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('Password@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP state
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [devOtpCode, setDevOtpCode] = useState<string | null>(null);

  // Loading & error states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handlePortalSwitch = (type: 'OWNER' | 'TENANT') => {
    setPortalType(type);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (type === 'OWNER') {
      setIdentifier('vikram@hodrealty.in');
    } else {
      setIdentifier('9876543210');
    }
  };

  const fillQuick = (id: string, pwd: string, pType: 'OWNER' | 'TENANT') => {
    setPortalType(pType);
    setIdentifier(id);
    setPassword(pwd);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  // Password Login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await authApi.login(identifier.trim(), password);

      if (res.user.role === 'TENANT') {
        const target = fromPath && fromPath.startsWith('/tenant') ? `${fromPath}${fromSearch}` : '/tenant';
        navigate(target, { replace: true });
      } else {
        const target = fromPath && fromPath.startsWith('/owner') ? `${fromPath}${fromSearch}` : '/owner';
        navigate(target, { replace: true });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials. Please verify your email/phone and password.');
    } finally {
      setLoading(false);
    }
  };

  // Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered mobile number or email address.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authApi.sendOtp(identifier.trim());
      setOtpSent(true);
      setCooldown(res.cooldownSeconds || 60);
      setSuccessMsg(res.message || 'OTP sent successfully!');
      if ((res.devCode || (res as any).devOtp)) {
        setDevOtpCode((res.devCode || (res as any).devOtp));
        setOtp((res.devCode || (res as any).devOtp));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP Login
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await authApi.verifyOtp(identifier.trim(), otp.trim());
      if (res.user.role === 'TENANT') {
        const target = fromPath && fromPath.startsWith('/tenant') ? `${fromPath}${fromSearch}` : '/tenant';
        navigate(target, { replace: true });
      } else {
        const target = fromPath && fromPath.startsWith('/owner') ? `${fromPath}${fromSearch}` : '/owner';
        navigate(target, { replace: true });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf8] flex flex-col justify-between font-sans">
      {/* Top Brand Bar */}
      <header className="border-b border-[#e5ece8] bg-white py-4 px-6 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#165b33] flex items-center justify-center text-white font-bold text-sm tracking-wider shadow-sm">
            HOD
          </div>
          <div>
            <span className="font-extrabold text-[#1c2b25] text-base tracking-tight">HOD Realty</span>
            <span className="text-[10px] text-[#5c7167] block -mt-1 font-medium">Property &amp; Tenant SaaS</span>
          </div>
        </div>
        <div className="text-xs text-[#5c7167] font-semibold hidden sm:flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4 text-[#165b33]" />
          <span>Multi-Tenant Enterprise Security</span>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-xl border border-[#e5ece8] animate-fadeIn">
          {/* Title */}
          <div className="text-center mb-5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#1c2b25]">Welcome to HOD Realty</h1>
            <p className="text-xs sm:text-sm text-[#5c7167] mt-1">
              Select your role and preferred sign-in method
            </p>
          </div>

          {/* Role Portal Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#f7faf8] rounded-xl border border-[#e5ece8] mb-4">
            <button
              type="button"
              onClick={() => handlePortalSwitch('OWNER')}
              className={`flex items-center justify-center py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                portalType === 'OWNER'
                  ? 'bg-white text-[#165b33] shadow-sm border border-[#e5ece8]'
                  : 'text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 mr-1.5" />
              <span>Owner &amp; Staff</span>
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('TENANT')}
              className={`flex items-center justify-center py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                portalType === 'TENANT'
                  ? 'bg-white text-[#165b33] shadow-sm border border-[#e5ece8]'
                  : 'text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              <User className="w-3.5 h-3.5 mr-1.5" />
              <span>Tenant / Resident</span>
            </button>
          </div>

          {/* Authentication Mode Switch: Password vs OTP */}
          <div className="flex border-b border-[#e5ece8] mb-4">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('PASSWORD');
                setErrorMsg(null);
              }}
              className={`flex-1 pb-2 text-xs font-bold text-center border-b-2 transition-colors ${
                authMethod === 'PASSWORD'
                  ? 'border-[#165b33] text-[#165b33]'
                  : 'border-transparent text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('OTP');
                setErrorMsg(null);
              }}
              className={`flex-1 pb-2 text-xs font-bold text-center border-b-2 transition-colors ${
                authMethod === 'OTP'
                  ? 'border-[#165b33] text-[#165b33]'
                  : 'border-transparent text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              Mobile OTP Login
            </button>
          </div>

          {/* Feedback Banners */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {devOtpCode && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center justify-between">
              <span>Development Test Code: <strong className="text-base text-amber-800 font-mono">{devOtpCode}</strong></span>
              <span className="text-[10px] bg-amber-200 px-2 py-0.5 rounded">Auto-filled</span>
            </div>
          )}

          {/* 1. PASSWORD LOGIN FORM */}
          {authMethod === 'PASSWORD' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1c2b25] mb-1">
                  {portalType === 'OWNER' ? 'Registered Email or Mobile' : '10-Digit Mobile Number or Email'}
                </label>
                <div className="relative">
                  {portalType === 'OWNER' ? (
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5c7167]" />
                  ) : (
                    <Smartphone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#165b33]" />
                  )}
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={portalType === 'OWNER' ? 'vikram@hodrealty.in' : '9876543210'}
                    className="hod-input pl-9 text-xs py-2.5 font-medium"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#1c2b25]">Password</label>
                  <span className="text-[11px] text-[#165b33] font-medium">Default: Password@123</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5c7167]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="hod-input pl-9 pr-9 text-xs py-2.5 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5c7167] hover:text-[#1c2b25]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#5c7167]">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#e5ece8] text-[#165b33] focus:ring-[#165b33]"
                  />
                  <span className="font-medium text-[#1c2b25]">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-2.5 text-xs font-bold flex items-center justify-center space-x-2 mt-2 shadow-sm"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                <span>{loading ? 'Authenticating...' : `Login with Password`}</span>
              </button>
            </form>
          )}

          {/* 2. OTP LOGIN FLOW */}
          {authMethod === 'OTP' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1c2b25] mb-1">
                  Registered Mobile Number or Email <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#165b33]" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. 9876543210 or vikram@hodrealty.in"
                      className="hod-input pl-9 text-xs py-2.5 font-medium w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={loading || cooldown > 0 || !identifier.trim()}
                    className="px-3 py-2 bg-[#165b33] hover:bg-[#134e2c] disabled:opacity-50 text-white text-xs font-bold rounded-xl whitespace-nowrap transition-colors"
                  >
                    {cooldown > 0 ? `Resend (${cooldown}s)` : otpSent ? 'Resend OTP' : 'Get OTP'}
                  </button>
                </div>
              </div>

              {otpSent && (
                <form onSubmit={handleVerifyOtp} className="space-y-3 animate-fadeIn">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#1c2b25]">
                        Enter 6-Digit OTP Code <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-[#5c7167]">Valid for 5 mins</span>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#165b33]" />
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="123456"
                        className="hod-input pl-9 text-base tracking-widest font-mono font-bold py-2"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 6}
                    className="w-full btn-primary py-2.5 text-xs font-bold flex items-center justify-center space-x-2 shadow-sm"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Log In'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Quick 1-Click Demo Logins */}
          <div className="mt-5 pt-4 border-t border-[#e5ece8]">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5c7167] mb-2 text-center">
              Quick 1-Click Demo Accounts
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => fillQuick('vikram@hodrealty.in', 'Password@123', 'OWNER')}
                className="p-1.5 bg-[#f7faf8] hover:bg-[#e8f4ec] rounded-lg border border-[#e5ece8] text-center font-medium text-[#1c2b25] transition-colors"
              >
                <span className="font-bold block text-[#165b33]">Owner</span>
                <span className="truncate block">Vikram</span>
              </button>
              <button
                type="button"
                onClick={() => fillQuick('sneha@hodrealty.in', 'Password@123', 'OWNER')}
                className="p-1.5 bg-[#f7faf8] hover:bg-[#e8f4ec] rounded-lg border border-[#e5ece8] text-center font-medium text-[#1c2b25] transition-colors"
              >
                <span className="font-bold block text-[#165b33]">Manager</span>
                <span className="truncate block">Sneha</span>
              </button>
              <button
                type="button"
                onClick={() => fillQuick('+91 98765 43210', 'Password@123', 'TENANT')}
                className="p-1.5 bg-[#f7faf8] hover:bg-[#e8f4ec] rounded-lg border border-[#e5ece8] text-center font-medium text-[#1c2b25] transition-colors"
              >
                <span className="font-bold block text-[#165b33]">Tenant Phone</span>
                <span className="truncate block">9876543210</span>
              </button>
              <button
                type="button"
                onClick={() => fillQuick('aarav@example.com', 'Password@123', 'TENANT')}
                className="p-1.5 bg-[#f7faf8] hover:bg-[#e8f4ec] rounded-lg border border-[#e5ece8] text-center font-medium text-[#1c2b25] transition-colors"
              >
                <span className="font-bold block text-[#165b33]">Tenant Email</span>
                <span className="truncate block">Aarav</span>
              </button>
            </div>
          </div>

          {/* Data Persistence Guarantee */}
          <div className="mt-4 pt-3 border-t border-[#f0f4f2] text-center">
            <p className="text-[11px] text-[#5c7167] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#165b33]" />
              <span>Full history preserved across property changes &amp; mobile logins</span>
            </p>
          </div>
        </div>

        <div className="w-full max-w-md mt-4">
          <InstallAppCard compact />
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 border-t border-[#e5ece8] bg-white text-xs text-[#5c7167]">
        House Of Dreams Realty • Tenant &amp; Property Management SaaS
      </footer>
    </div>
  );
};
