import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  LogOut,
  ClipboardList,
  PlusCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdminOrders?: () => void;
  onOpenAddProduct?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onOpenAdminOrders,
  onOpenAddProduct,
}) => {
  const { isAdmin, adminEmail, loginWithCredentials, logoutAdmin } = useAuth();
  
  const [username, setUsername] = useState<string>('SP@GMAIL.COM');
  const [password, setPassword] = useState<string>('SP@123456');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [successToast, setSuccessToast] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginWithCredentials(username, password);
      if (result.success) {
        setSuccessToast('Successfully authenticated as SP Admin!');
        setTimeout(() => {
          setSuccessToast('');
          onClose();
        }, 1200);
      } else {
        setError(result.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err: any) {
      setError('An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setUsername('SP@GMAIL.COM');
    setPassword('SP@123456');
    setError('');
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setSuccessToast('Logged out of SP Admin portal');
    setTimeout(() => {
      setSuccessToast('');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#F0E4DC] relative animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="bg-[#332A26] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#F0DDD2] hover:text-white transition-colors cursor-pointer"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#9C5D4B] text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6 text-[#F0DDD2]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-amber-200 text-[10px] font-bold tracking-wider uppercase mb-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Bakery Management</span>
              </div>
              <h3 className="font-serif-display text-2xl font-bold tracking-tight text-[#FAF4F0]">
                SP Admin Portal
              </h3>
            </div>
          </div>
          <p className="text-xs text-[#D8C6BD] mt-2">
            Secure bakery dashboard for live orders, KOT printing, and menu management.
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Success Banner */}
          {successToast && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successToast}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-medium flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Authentication Failed</div>
                <div className="mt-0.5">{error}</div>
              </div>
            </div>
          )}

          {/* If already logged in as Admin */}
          {isAdmin ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#FAF1EB] border border-[#EADBD0] rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8C7E77] font-semibold">Active Session</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                    Admin Authenticated
                  </span>
                </div>
                <div className="font-mono text-sm font-bold text-[#332A26] flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[#9C5D4B]" />
                  <span>{adminEmail || 'SP@GMAIL.COM'}</span>
                </div>
              </div>

              {/* Quick Admin Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                {onOpenAdminOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdminOrders();
                    }}
                    className="p-3 rounded-2xl bg-[#9C5D4B] hover:bg-[#854D3D] text-white text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    <ClipboardList className="w-5 h-5 text-[#F0DDD2]" />
                    <span>Orders Dashboard</span>
                  </button>
                )}

                {onOpenAddProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAddProduct();
                    }}
                    className="p-3 rounded-2xl bg-[#332A26] hover:bg-[#4A3E39] text-white text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    <PlusCircle className="w-5 h-5 text-[#F0DDD2]" />
                    <span>Add New Cake</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out of Admin</span>
              </button>
            </div>
          ) : (
            /* Login Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Username Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#4A3E39] flex items-center justify-between">
                  <span>Username / Email</span>
                  <span className="text-[10px] text-[#8C7E77] font-normal">Registered Admin ID</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="SP@GMAIL.COM"
                    className="w-full pl-10 pr-4 py-3 bg-[#FFFAF7] border border-[#EADBD0] rounded-2xl text-xs sm:text-sm font-mono text-[#332A26] placeholder:text-[#A89890] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] transition-all"
                  />
                  <Mail className="w-4 h-4 text-[#8C7E77] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#4A3E39] flex items-center justify-between">
                  <span>Password</span>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-[#9C5D4B] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="w-3 h-3" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" /> Show
                      </>
                    )}
                  </button>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="SP@123456"
                    className="w-full pl-10 pr-10 py-3 bg-[#FFFAF7] border border-[#EADBD0] rounded-2xl text-xs sm:text-sm font-mono text-[#332A26] placeholder:text-[#A89890] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] transition-all"
                  />
                  <Lock className="w-4 h-4 text-[#8C7E77] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8C7E77] hover:text-[#332A26] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Quick Fill Preset Box */}
              <div className="p-3 bg-[#FAF1EB] rounded-2xl border border-[#EADBD0] flex items-center justify-between gap-2">
                <div className="text-[11px] text-[#7B4232]">
                  <div><strong>Admin User:</strong> <span className="font-mono">SP@GMAIL.COM</span></div>
                  <div><strong>Password:</strong> <span className="font-mono">SP@123456</span></div>
                </div>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#F5EAE4] border border-[#E8D4C8] text-[#9C5D4B] text-[11px] font-bold shrink-0 transition-colors cursor-pointer shadow-2xs"
                >
                  Quick Fill
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#9C5D4B] hover:bg-[#854D3D] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#9C5D4B]/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Sign In to Admin Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Security Note */}
          <div className="text-center text-[10px] text-[#A89890] pt-2">
            Protected SP Bakery Administration Dashboard • Encrypted Session
          </div>

        </div>

      </div>
    </div>
  );
};
