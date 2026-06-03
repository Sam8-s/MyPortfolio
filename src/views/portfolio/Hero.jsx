import { useState, useEffect } from 'react';
import { useDb } from '../../context/DbContext';
import HeroShape from '../../components/HeroShape';
import { Mail, ArrowRight, Download, Lock } from 'lucide-react';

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

// Typewriter component loops through role items
const Typewriter = ({ roles }) => {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!roles || roles.length === 0) return;
    
    let timer;
    const activeRole = roles[currentRoleIndex] || '';
    const typingSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && currentText === activeRole) {
      // Pause at full word
      timer = setTimeout(() => setIsDeleting(true), 2500);
    } else if (isDeleting && currentText === '') {
      Promise.resolve().then(() => {
        setIsDeleting(false);
        setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
      });
    } else {
      timer = setTimeout(() => {
        setCurrentText(
          isDeleting
            ? activeRole.substring(0, currentText.length - 1)
            : activeRole.substring(0, currentText.length + 1)
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentRoleIndex, roles]);

  return <span className="typewriter-cursor text-cyan-400 font-bold text-glow-cyan">{currentText}</span>;
};

export const Hero = () => {
  const { profile, resumePdf } = useDb();

  const handleScrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const roles = profile?.typewriter_roles || [
    "AI & ML Engineer",
    "Software Developer",
    "Data Science Enthusiast"
  ];

  return (
    <section
      id="home"
      className="min-h-[85vh] flex flex-col-reverse lg:flex-row items-center justify-between gap-12 pt-8 lg:pt-16 pb-8"
    >
      {/* Left side text column */}
      <div className="flex-1 space-y-6 text-center lg:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-display uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          Open for Internships & Projects
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold leading-tight text-white">
          Hi, I'm <br className="sm:hidden" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 drop-shadow-lg">
            Samyuktha Doddapineni
          </span>
        </h1>

        <h2 className="text-xl sm:text-2xl font-heading font-medium text-gray-400 h-[40px] flex items-center justify-center lg:justify-start">
          <Typewriter roles={roles} />
        </h2>

        <p className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-gray-400 leading-relaxed font-sans">
          {profile?.tagline || "Motivated B.Tech (AI-ML) student passionate about programming and real-world ML applications."}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
          <button
            onClick={handleScrollToProjects}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-semibold text-sm shadow-[0_0_15px_rgba(6,182,212,0.35)] flex items-center justify-center gap-2 group transition"
          >
            <span>View My Work</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          {resumePdf ? (
            <a
              href={resumePdf}
              download="Samyuktha_Doddapineni_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-violet-500/30 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-violet-400" />
              <span>Download Resume</span>
            </a>
          ) : (
            <button
              onClick={() => alert("Resume file is currently empty. You can upload it from the admin settings!")}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-gray-500" />
              <span>Download Resume</span>
            </button>
          )}
        </div>

        {/* Social Icons anchors */}
        <div className="flex items-center justify-center lg:justify-start gap-5 pt-4">
          <a
            href={profile?.github || "https://github.com/Sam8-sh"}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/20 hover:scale-110 transition"
            aria-label="GitHub Profile"
          >
            <Github className="w-5 h-5" />
          </a>
          <a
            href={profile?.linkedin || "https://www.linkedin.com/in/samyuktha-d-877625290"}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-violet-400 hover:border-violet-500/20 hover:scale-110 transition"
            aria-label="LinkedIn Profile"
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href={`mailto:${profile?.email || 'd.samyu2626@gmail.com'}`}
            className="p-2.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/20 hover:scale-110 transition"
            aria-label="Send Email"
          >
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </div>

      {/* Right side graphical / image column */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full max-w-[420px] lg:max-w-none">
        
        {/* Orbital profile picture container */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full mb-6">
          {/* Planetary Orbital Ring (CSS 3D rotate helper) */}
          <div className="absolute inset-[-15px] rounded-full border border-cyan-400/20 animate-spin-slow pointer-events-none" style={{ animationDuration: '15s' }}>
            {/* Spinning orb particle */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse" />
          </div>
          <div className="absolute inset-[-20px] rounded-full border border-dashed border-violet-400/10 animate-spin-slow pointer-events-none" style={{ animationDuration: '28s', animationDirection: 'reverse' }}>
            {/* Reverse spinning orb */}
            <div className="absolute bottom-1/2 right-0 translate-y-1/2 w-2.5 h-2.5 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
          </div>

          {/* Profile circle frame */}
          <div className="w-full h-full rounded-full p-[3px] bg-gradient-to-tr from-cyan-500 via-transparent to-violet-500 shadow-[0_0_35px_rgba(6,182,212,0.25)] flex items-center justify-center overflow-hidden">
            {profile?.photo_url ? (
              <div className="relative w-full h-full rounded-full overflow-hidden bg-space-dark">
                <img
                  src={profile.photo_url}
                  alt="Samyuktha Doddapineni"
                  className="w-full h-full object-cover"
                />
                {/* Glossy inner shadow overlay */}
                <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]" />
              </div>
            ) : (
              // Styled initials placeholder
              <div className="w-full h-full rounded-full bg-space-dark border border-dashed border-white/20 flex flex-col items-center justify-center relative">
                <span className="font-heading font-black text-6xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 tracking-tighter">
                  SD
                </span>
                <span className="text-[9px] text-gray-500 font-display tracking-widest flex items-center gap-1 mt-1">
                  <Lock className="w-2.5 h-2.5" /> EDITABLE
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Hero Interactive 3D Canvas element */}
        <div className="w-full">
          <HeroShape />
        </div>
      </div>
    </section>
  );
};

export default Hero;
