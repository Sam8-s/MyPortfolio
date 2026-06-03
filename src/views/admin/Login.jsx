import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDb } from '../../context/DbContext';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import GlassCard from '../../components/GlassCard';
import { Lock, Mail, KeyRound, AlertCircle, Sparkles, Database, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { isDemoMode } = useDb();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please provide both email and password.");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg('');

      if (isSupabaseConfigured) {
        // 1. Supabase Mode Auth SignIn
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        
        if (error) throw error;
        
        // Success
        navigate('/admin/dashboard');
      } else {
        // 2. Local Demo Mode Simulated Auth
        const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'd.samyu2626@gmail.com';
        const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';
        if (email === adminEmail && password === adminPassword) {
          sessionStorage.setItem('admin_token', 'demo_authorized_session');
          sessionStorage.setItem('admin_email', email);
          navigate('/admin/dashboard');
        } else {
          setErrorMsg("Access Denied: Invalid administrator credentials.");
        }
      }
    } catch (err) {
      console.error("Authentication failed:", err);
      setErrorMsg(err.message || "Failed to authenticate administrator.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-space-black relative flex flex-col items-center justify-center p-4">
      {/* Decorative linear background meshes */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[350px] h-[350px] rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-[350px] h-[350px] rounded-full bg-violet-500/5 blur-[100px] pointer-events-none" />

      {/* Floating Return Button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-display uppercase tracking-wider flex items-center gap-1.5 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Portfolio</span>
      </button>

      {/* Login box */}
      <div className="w-full max-w-[400px] relative z-10">
        <GlassCard glowColor="cyan" className="p-8 border-white/5 bg-space-dark/80 relative">
          
          {/* Logo Header */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 mb-8">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 flex items-center justify-center font-heading font-black text-lg text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              SD
            </div>
            <div>
              <h2 className="font-display font-black text-xl text-white tracking-wider">
                ADMIN CONSOLE
              </h2>
              <span className="text-[10px] text-gray-500 font-heading uppercase tracking-widest flex items-center gap-1.5 justify-center mt-1">
                <Lock className="w-3 h-3 text-cyan-400" /> SECURE LOGIN PANEL
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 mb-5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="leading-snug">{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-widest flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-cyan-400" /> Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="d.samyu2626@gmail.com"
                className="w-full text-sm py-2 px-3 focus:border-cyan-400 focus:shadow-[0_0_8px_rgba(6,182,212,0.2)] bg-white/5 border border-white/10 rounded-lg text-white"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-widest flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-violet-400" /> Keycode / Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  className="w-full text-sm py-2 pl-3 pr-10 focus:border-cyan-400 focus:shadow-[0_0_8px_rgba(6,182,212,0.2)] bg-white/5 border border-white/10 rounded-lg text-white"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition flex items-center justify-center"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Login Action Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-sm tracking-widest uppercase transition flex items-center justify-center gap-2 mt-8 shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50"
            >
              {isLoading ? "Validating Keycode..." : "Verify Administrator"}
            </button>
          </form>

          {/* Database Mode Indicating Footer */}
          <div className="mt-8 border-t border-white/5 pt-4 text-center">
            <span className="inline-flex items-center gap-1.5 text-[9px] text-gray-500 font-display uppercase tracking-wider">
              {isDemoMode ? (
                <>
                  <Database className="w-3 h-3 text-cyan-400" />
                  <span>DEMO DATABASE fallbacks active</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 text-violet-400 animate-pulse" />
                  <span>Connected to Supabase DB</span>
                </>
              )}
            </span>
          </div>

        </GlassCard>
      </div>
    </div>
  );
};

export default Login;
