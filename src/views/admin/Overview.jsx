import { useState, useEffect } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { dbService } from '../../services/dbService';
import { Sparkles, Terminal, FileCode, CheckCircle, Mail, AlertTriangle, Eye, ArrowRight, UserSquare } from 'lucide-react';

export const Overview = ({ setActiveTab }) => {
  const { isDemoMode } = useDb();
  const [recentMsgs, setRecentMsgs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentMessages = async () => {
      try {
        const inboxList = await dbService.getContactMessages();
        // Take top 3 recent messages
        setRecentMsgs(inboxList.slice(0, 3));
      } catch (err) {
        console.error("Failed to load inbox stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentMessages();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await dbService.toggleMessageRead(id);
      // Refresh local list
      const inboxList = await dbService.getContactMessages();
      setRecentMsgs(inboxList.slice(0, 3));
    } catch (err) {
      alert("Failed to toggle read state: " + err.message);
    }
  };

  return (
    <div className="space-y-8 text-left animate-fade-in">
      
      {/* Welcome Banner Card */}
      <GlassCard glowColor="cyan" className="p-6 md:p-8 border-white/5 bg-gradient-to-r from-space-dark to-[#0f172a]/40 relative overflow-hidden">
        {/* Floating background details */}
        <div className="absolute right-[-10%] top-[-20%] w-60 h-60 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none" />
        
        <div className="space-y-4 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold font-display uppercase tracking-widest">
            <Terminal className="w-3.5 h-3.5" /> Core System Online
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-black text-white leading-tight">
            Hi, Samyuktha Doddapineni!
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed font-sans">
            Welcome to your immersive 3D administration console. From here, you can add, edit, or remove all assets (projects, certifications, testimonials, personal gallery moments) and view visitor communications without modifying a single line of code!
          </p>
        </div>
      </GlassCard>

      {/* Grid Content section: DB adapter & quick stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* DB Configuration details box */}
        <GlassCard className="lg:col-span-8 space-y-6 border-white/5 bg-space-dark/80" glowColor="violet">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="font-display font-bold text-base text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" /> System Connectivity
            </h3>
            <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest">
              Adapter Driver Config
            </span>
          </div>

          <div className="space-y-4">
            {isDemoMode ? (
              // Local Demo Warning Callout
              <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/20 flex gap-4">
                <AlertTriangle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-cyan-300">Running in Local Storage Sandbox</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    No active Supabase keys detected in `.env`. The database has activated **Dual Mode Fallback**. Every change you perform (adding projects, editing education scoring, cropping photos) will be successfully cached in browser memory `localStorage`.
                  </p>
                </div>
              </div>
            ) : (
              // Connected Production Callout
              <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-500/20 flex gap-4">
                <CheckCircle className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-violet-300">Connected to Supabase PostgreSQL</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Your database is successfully connected to the Supabase cloud cluster. All uploads, profile photos, and projects are permanently secured in remote storage tables.
                  </p>
                </div>
              </div>
            )}

            {/* Quick Action Shortcuts Panel */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold font-display uppercase tracking-widest text-gray-400">Quick Dashboard Actions</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setActiveTab('projects')}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.08] transition flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">Add New Project</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-violet-500/20 hover:bg-white/[0.08] transition flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-2">
                    <UserSquare className="w-4 h-4 text-violet-400" />
                    <span className="text-xs font-semibold text-white">Upload Profile Photo</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Mini Contact Form Messages Inbox */}
        <div className="lg:col-span-4 flex flex-col h-full">
          <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/80 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-400" /> Recent Mailbox
                </h3>
                <button
                  onClick={() => setActiveTab('inbox')}
                  className="text-[10px] font-semibold text-cyan-400 hover:underline"
                >
                  View All
                </button>
              </div>

              {loading ? (
                <p className="text-xs text-gray-500">Loading inbox items...</p>
              ) : recentMsgs.length > 0 ? (
                <div className="space-y-3">
                  {recentMsgs.map(msg => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-lg border text-xs leading-relaxed space-y-1 ${msg.read ? 'bg-white/[0.02] border-white/5 text-gray-400' : 'bg-cyan-500/5 border-cyan-500/20 text-gray-200'}`}
                    >
                      <div className="flex justify-between items-center font-display font-semibold">
                        <span className="truncate max-w-[120px]">{msg.name}</span>
                        <button
                          onClick={() => handleMarkRead(msg.id)}
                          className="text-[9px] font-bold text-cyan-400 hover:text-cyan-300"
                        >
                          {msg.read ? 'Mark Unread' : 'Mark Read'}
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-500 truncate">{msg.email}</p>
                      <p className="line-clamp-2 text-[11px] pt-1">{msg.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-gray-500 font-display">
                  Inbox is currently empty.
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-white/5">
              <button
                onClick={() => setActiveTab('inbox')}
                className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 flex items-center justify-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Go to Inbox Messages</span>
              </button>
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default Overview;
