import { useState, useEffect } from 'react';
import { useDb } from '../../context/DbContext';
import StarField from '../../components/StarField';
import Hero from './Hero';
import About from './About';
import Projects from './Projects';
import Skills from './Skills';
import Certifications from './Certifications';
import Resume from './Resume';
import Testimonials from './Testimonials';
import Moments from './Moments';
import Contact from './Contact';
import { Menu, X, ArrowUp, Lock, Sparkles, Database, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PortfolioLayout = () => {
  const { siteSettings, isDemoMode, loading } = useDb();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showDemoInfo, setShowDemoInfo] = useState(false);

  // Navigation Links
  const navLinks = [
    { label: 'Home', id: 'home', setting: 'show_hero' },
    { label: 'About', id: 'about', setting: 'show_about' },
    { label: 'Projects', id: 'projects', setting: 'show_projects' },
    { label: 'Skills', id: 'skills', setting: 'show_skills' },
    { label: 'Badges', id: 'certifications', setting: 'show_certifications' },
    { label: 'Moments', id: 'moments', setting: 'show_moments' },
    { label: 'Resume', id: 'resume', setting: 'show_resume' },
    { label: 'Reviews', id: 'testimonials', setting: 'show_testimonials' },
    { label: 'Contact', id: 'contact', setting: 'show_contact' }
  ];

  // Filter links by visibility settings in database
  const visibleLinks = navLinks.filter(
    link => siteSettings[link.setting] !== 'false'
  );

  useEffect(() => {
    const handleScroll = () => {
      // Toggle back to top button
      setShowScrollTop(window.scrollY > 400);

      // Track active section in viewport
      const scrollPosition = window.scrollY + 200;
      for (const link of visibleLinks) {
        const el = document.getElementById(link.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(link.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleLinks]);

  // Update document title and meta description dynamically based on siteSettings
  useEffect(() => {
    if (siteSettings) {
      document.title = siteSettings.site_title || siteSettings.seo_title || "Samyuktha Doddapineni | 3D AI-ML Engineer Portfolio";
      
      let metaDesc = document.querySelector('meta[name="description"]');
      const descVal = siteSettings.meta_description || siteSettings.seo_description || "Interactive 3D developer portfolio of Samyuktha Doddapineni.";
      if (metaDesc) {
        metaDesc.setAttribute('content', descVal);
      } else {
        metaDesc = document.createElement('meta');
        metaDesc.name = "description";
        metaDesc.content = descVal;
        document.head.appendChild(metaDesc);
      }
    }
  }, [siteSettings]);

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  if (loading) {
    return (
      <div className="min-height-screen bg-space-black flex flex-col items-center justify-center text-white">
        {/* Immersive space loader */}
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute w-full h-full rounded-full border-4 border-t-cyan-400 border-r-violet-400 border-b-transparent border-l-transparent animate-spin" />
          <span className="font-heading font-bold text-lg text-cyan-400 animate-pulse">SD</span>
        </div>
        <p className="mt-4 font-display text-sm tracking-widest text-gray-400 animate-pulse">
          PREPARING 3D ENVIRONMENT...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-gray-300">
      {/* Immersive 3D Space Background */}
      <StarField />

      {/* Floating Navigation Header */}
      <header className="sticky top-0 z-50 w-full px-4 py-4 md:px-8">
        <nav className="max-w-7xl mx-auto glass-panel px-6 py-3 rounded-full flex items-center justify-between glow-cyan transition-all border-white/5">
          {/* Logo / Initials */}
          <div
            onClick={() => scrollTo('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 flex items-center justify-center font-heading font-black text-sm text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-transform">
              SD
            </div>
            <span className="font-heading text-sm font-bold tracking-widest text-white hidden sm:inline-block bg-clip-text bg-gradient-to-r from-white to-gray-400">
              SAMYUKTHA.D
            </span>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden lg:flex items-center gap-6">
            {visibleLinks.map(link => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={`
                  text-xs font-display font-medium uppercase tracking-wider transition-colors py-1
                  ${activeSection === link.id
                    ? 'text-cyan-400 text-glow-cyan'
                    : 'text-gray-400 hover:text-white'}
                `}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Admin Control Trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin')}
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-400/30 text-gray-300 hover:text-cyan-400 text-xs font-display uppercase tracking-wider flex items-center gap-1.5 transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute left-4 right-4 mt-2 glass-panel rounded-2xl p-4 glow-violet border-white/5 animate-fade-in z-50">
            <div className="flex flex-col gap-3">
              {visibleLinks.map(link => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className={`
                    w-full text-left py-2 px-3 rounded-lg text-sm font-display font-medium uppercase tracking-wider transition-all
                    ${activeSection === link.id
                      ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 pl-4'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                  `}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Section Content Wrapper */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-4 space-y-24 md:space-y-36">
        {siteSettings.show_hero !== 'false' && <Hero />}
        {siteSettings.show_about !== 'false' && <About />}
        {siteSettings.show_projects !== 'false' && <Projects />}
        {siteSettings.show_skills !== 'false' && <Skills />}
        {siteSettings.show_certifications !== 'false' && <Certifications />}
        {siteSettings.show_moments !== 'false' && <Moments />}
        {siteSettings.show_resume !== 'false' && <Resume />}
        {siteSettings.show_testimonials !== 'false' && <Testimonials />}
        {siteSettings.show_contact !== 'false' && <Contact />}
      </main>

      {/* Standard Footer */}
      <footer className="w-full mt-24 py-8 border-t border-white/5 bg-space-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center">
          <div className="flex items-center gap-2">
            <span className="font-heading font-black text-white text-sm">SAMYUKTHA DODDAPINENI</span>
            <span className="text-gray-500">|</span>
            <span className="text-xs text-cyan-400 font-display">AI & ML Engineer</span>
          </div>
          
          <p className="text-xs text-gray-500 font-sans">
            © {new Date().getFullYear()} All rights reserved. Designed with custom 3D dynamics.
          </p>

          {/* Social Icons */}
          <div className="flex gap-4">
            <a href="https://github.com/Sam8-sh" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-cyan-400 transition">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/samyuktha-d-877625290" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-violet-400 transition">
              LinkedIn
            </a>
            <a href="mailto:d.samyu2626@gmail.com" className="text-gray-400 hover:text-cyan-400 transition">
              Email
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Demo Mode Badge & Alert Box */}
      {isDemoMode && (
        <div className="fixed bottom-4 left-4 z-50">
          <div className="relative">
            <button
              onClick={() => setShowDemoInfo(!showDemoInfo)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-semibold shadow-[0_4px_12px_rgba(6,182,212,0.3)] animate-pulse hover:animate-none transition"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>Demo Mode Active</span>
              <Info className="w-3.5 h-3.5 ml-0.5 text-cyan-300" />
            </button>

            {showDemoInfo && (
              <div className="absolute bottom-10 left-0 w-80 glass-panel p-4 rounded-xl glow-cyan text-xs leading-relaxed border-cyan-500/20 text-gray-300">
                <div className="flex items-center gap-1.5 mb-2 font-display font-semibold text-white">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h4>Local Storage Simulation Active</h4>
                </div>
                <p className="mb-2">
                  No active Supabase keys detected in `.env`. The website has generated 
                  pre-seeded values and handles all changes locally in your browser.
                </p>
                <div className="bg-white/5 p-2 rounded border border-white/5 font-mono text-[10px] text-gray-400 space-y-1 mb-2">
                  <div>• Add, edit, reorder projects/skills</div>
                  <div>• Upload and crop custom photos</div>
                  <div>• Store submissions in your local inbox</div>
                </div>
                <p className="text-[10px] text-gray-500">
                  Add <code className="text-cyan-300">VITE_SUPABASE_URL</code> and <code className="text-cyan-300">VITE_SUPABASE_ANON_KEY</code> to connect a production server.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Back to top arrow */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-4 right-4 z-50 p-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:scale-110 shadow-[0_4px_12px_rgba(6,182,212,0.4)] text-white transition"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default PortfolioLayout;
