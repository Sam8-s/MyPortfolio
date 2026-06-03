import { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { Mail, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';

export const Inbox = ({ activeTab }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsg, setSelectedMsg] = useState(null); // Message displayed in expander modal

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const list = await dbService.getContactMessages();
      setMessages(list);
    } catch (err) {
      console.error("Failed to load inbox messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve(); // Defer to next microtask to avoid synchronous setState warning
      if (!active) return;
      setLoading(true);
      try {
        const list = await dbService.getContactMessages();
        if (active) setMessages(list);
      } catch (err) {
        console.error("Failed to load inbox messages:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleToggleRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await dbService.toggleMessageRead(id);
      await fetchMessages();
    } catch (err) {
      alert("Failed to toggle read state: " + err.message);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to permanently delete this message?")) return;
    try {
      await dbService.deleteContactMessage(id);
      if (selectedMsg && selectedMsg.id === id) {
        setSelectedMsg(null);
      }
      await fetchMessages();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleExpandMessage = async (msg) => {
    setSelectedMsg(msg);
    if (!msg.read) {
      // Mark as read automatically when expanding
      try {
        await dbService.toggleMessageRead(msg.id);
        await fetchMessages();
      } catch (err) {
        console.warn("Could not mark as read upon expansion", err);
      }
    }
  };

  return (
    <div className="space-y-8 text-left animate-fade-in pb-16">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-wider">
            Contact Inbox
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Visitor submissions & communications
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Message List (col-span-7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center text-xs font-display uppercase tracking-widest text-gray-500 mb-2">
            <span>Submissions List ({messages.length} Items)</span>
            <button
              onClick={fetchMessages}
              className="text-cyan-400 hover:underline"
            >
              Sync Inbox
            </button>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center items-center text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map(msg => {
                const isSelected = selectedMsg && selectedMsg.id === msg.id;
                
                return (
                  <div
                    key={msg.id}
                    onClick={() => handleExpandMessage(msg)}
                    className={`
                      p-4 rounded-xl border cursor-pointer transition-all duration-300 relative text-left hover:scale-[1.01]
                      ${msg.read 
                        ? 'bg-white/[0.02] border-white/5 text-gray-400' 
                        : 'bg-cyan-500/5 border-cyan-500/20 text-gray-200 shadow-[0_0_8px_rgba(6,182,212,0.05)]'}
                      ${isSelected ? 'border-cyan-400/40 bg-cyan-950/20' : ''}
                    `}
                  >
                    {/* Read indicator */}
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      <button
                        onClick={(e) => handleToggleRead(msg.id, e)}
                        className="p-1 rounded hover:bg-white/5 text-gray-500 hover:text-white transition"
                        title={msg.read ? "Mark Unread" : "Mark Read"}
                      >
                        {msg.read ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-cyan-400" />}
                      </button>
                      <button
                        onClick={(e) => handleDelete(msg.id, e)}
                        className="p-1 rounded hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition"
                        title="Delete Message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5 pr-14">
                      {/* Sender Info */}
                      <h4 className="text-xs font-bold text-white flex items-center gap-2">
                        <span className="truncate max-w-[150px]">{msg.name}</span>
                        {!msg.read && (
                          <span className="text-[8px] font-black text-cyan-400 bg-cyan-500/10 px-1 rounded border border-cyan-500/20 uppercase tracking-widest animate-pulse">
                            NEW
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{msg.email}</p>
                      
                      {/* Message preview snippet */}
                      <p className="text-[11px] font-sans leading-normal pt-1.5 line-clamp-2">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-gray-500 font-display border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
              <Mail className="w-8 h-8 text-gray-700 mx-auto mb-3" />
              <span>Inbox is currently empty.</span>
            </div>
          )}
        </div>

        {/* Right Side: Message Detail Expander (col-span-5) */}
        <div className="lg:col-span-5">
          <GlassCard glowColor="violet" className="p-6 border-white/5 bg-space-dark/85 min-h-[350px] flex flex-col justify-between">
            {selectedMsg ? (
              <div className="space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-violet-400" /> Message Details
                    </h3>
                    <span className="text-[9px] font-mono text-gray-500">
                      ID: {selectedMsg.id.substring(0, 8)}
                    </span>
                  </div>

                  {/* Sender coordinate cards */}
                  <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-xs space-y-1">
                    <div><span className="text-gray-500 font-bold uppercase tracking-wider text-[9px] block">Sender Name</span> <span className="text-white font-semibold">{selectedMsg.name}</span></div>
                    <div className="pt-2"><span className="text-gray-500 font-bold uppercase tracking-wider text-[9px] block">Sender Email</span> <a href={`mailto:${selectedMsg.email}`} className="text-cyan-400 hover:underline font-mono">{selectedMsg.email}</a></div>
                  </div>

                  {/* Full message body */}
                  <div className="space-y-1.5">
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-[9px] block">Full Message Context</span>
                    <div className="p-4 rounded-xl bg-space-black border border-white/5 text-xs text-gray-200 leading-relaxed font-sans max-h-[220px] overflow-y-auto whitespace-pre-wrap">
                      {selectedMsg.message}
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-white/5 flex gap-2">
                  <button
                    onClick={(e) => handleToggleRead(selectedMsg.id, e)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    {selectedMsg.read ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-cyan-400" />}
                    <span>{selectedMsg.read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <button
                    onClick={(e) => handleDelete(selectedMsg.id, e)}
                    className="py-1.5 px-3 rounded-lg bg-red-950/20 border border-red-500/30 text-red-400 hover:bg-red-950/40 hover:text-red-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Permanently</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-600 gap-2">
                <Eye className="w-10 h-10 text-gray-700" />
                <span className="text-[11px] font-display uppercase tracking-widest">No Message Expanded</span>
                <p className="text-[10px] text-gray-500 max-w-[200px] text-center mt-1">
                  Select a message card from the left panel list to view full communication details.
                </p>
              </div>
            )}
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default Inbox;
