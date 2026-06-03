import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { dbService } from '../../services/dbService';
import { Mail, Send, CheckCircle2, AlertCircle, SendToBack, Loader2 } from 'lucide-react';

// Custom inline SVG components (Lucide deprecated brand icons in modern versions)
const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Linkedin = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export const Contact = () => {
  const { profile } = useDb();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setErrorMessage("Please complete all details before sending.");
      return;
    }

    try {
      setIsSending(true);
      setErrorMessage('');

      // 1. Ingest contact request directly in Supabase or local storage mock DB
      await dbService.submitContactMessage(formData);

      // 2. Trigger gorgeous flying envelope success transition
      setTimeout(() => {
        setIsSending(false);
        setIsSent(true);
        setFormData({ name: '', email: '', message: '' });
        
        // Reset sent status after 5 seconds
        setTimeout(() => setIsSent(false), 5000);
      }, 1000);

    } catch (err) {
      console.error("Error submitting contact form:", err);
      setErrorMessage("An unexpected error occurred. Please contact Samyuktha directly via email.");
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          CONTACT ME
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          Get In Touch & Collaborate
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto items-stretch">
        
        {/* Left Side: Contact Anchors & Info */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          <GlassCard glowColor="violet" className="p-6 flex flex-col justify-between h-full border-white/5 bg-space-dark/80 relative">
            <div className="space-y-6">
              <h3 className="font-display font-bold text-lg text-white">Let's Connect!</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                "Whether you have a technical project inquiry, internship offer, or simply want to chat about AI & ML applications, feel free to send a message!"
              </p>

              {/* Anchors lists */}
              <div className="space-y-4 pt-2">
                {/* Email */}
                <a
                  href={`mailto:${profile?.email || 'd.samyu2626@gmail.com'}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.08] transition group text-left"
                >
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:scale-105 transition-transform">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="text-gray-500 font-semibold font-display">DIRECT EMAIL</div>
                    <div className="text-white font-medium break-all">{profile?.email || 'd.samyu2626@gmail.com'}</div>
                  </div>
                </a>

                {/* LinkedIn */}
                <a
                  href={profile?.linkedin || "https://www.linkedin.com/in/samyuktha-d-877625290"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-violet-500/20 hover:bg-white/[0.08] transition group text-left"
                >
                  <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 group-hover:scale-105 transition-transform">
                    <Linkedin className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="text-gray-500 font-semibold font-display">LINKEDIN</div>
                    <div className="text-white font-medium">Samyuktha Doddapineni</div>
                  </div>
                </a>

                {/* GitHub */}
                <a
                  href={profile?.github || "https://github.com/Sam8-sh"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.08] transition group text-left"
                >
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:scale-105 transition-transform">
                    <Github className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="text-gray-500 font-semibold font-display">GITHUB</div>
                    <div className="text-white font-medium">@Sam8-sh</div>
                  </div>
                </a>
              </div>
            </div>

            <div className="mt-8 text-[9px] text-gray-600 font-heading tracking-widest text-center uppercase">
              JNTU Hyderabad • B.Tech AI-ML
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Form Panel */}
        <div className="lg:col-span-8 flex">
          <GlassCard glowColor="cyan" className="p-6 md:p-8 flex flex-col justify-between w-full border-white/5 bg-space-dark/80 relative overflow-hidden">
            
            {/* If Form has successfully sent */}
            {isSent ? (
              <div className="flex flex-col items-center justify-center text-center py-12 space-y-4 animate-fade-in relative">
                {/* 3D Floating Envelope Success animation */}
                <div className="relative w-24 h-24 flex items-center justify-center">
                  {/* Floating envelope path */}
                  <div className="absolute w-12 h-8 border border-cyan-400/40 rounded bg-cyan-950/40 flex items-center justify-center text-cyan-400 animate-bounce">
                    <Send className="w-5 h-5" />
                  </div>
                  <CheckCircle2 className="w-16 h-16 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] rounded-full bg-space-black relative z-10" />
                </div>
                <h3 className="font-display font-bold text-xl text-white">Message Transmitted!</h3>
                <p className="text-xs text-gray-400 max-w-sm">
                  Your message has been successfully logged. Samyuktha can review this submission instantly inside her admin panel.
                </p>
                <button
                  onClick={() => setIsSent(false)}
                  className="px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold font-display text-gray-300 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              // Main Form Fields View
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-2">
                  <SendToBack className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-display font-bold text-lg text-white">Send Inquiries</h3>
                </div>

                {errorMessage && (
                  <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-gray-400 font-display uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. John Doe"
                      className="w-full text-sm"
                      disabled={isSending}
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-gray-400 font-display uppercase tracking-wider">Your Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. john@example.com"
                      className="w-full text-sm"
                      disabled={isSending}
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-gray-400 font-display uppercase tracking-wider">Your Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Write your text here..."
                    className="w-full text-sm resize-none"
                    disabled={isSending}
                  />
                </div>

                <div className="pt-2 text-right">
                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-semibold text-sm shadow-[0_0_15px_rgba(6,182,212,0.35)] flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-white" />
                        <span>Transmit Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </GlassCard>
        </div>

      </div>
    </section>
  );
};

export default Contact;
