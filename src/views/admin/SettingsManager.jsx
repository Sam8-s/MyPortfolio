import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { Settings, CheckCircle2, AlertCircle, Eye, EyeOff, Sparkles } from 'lucide-react';

export const SettingsManager = () => {
  const { siteSettings, refreshAllData } = useDb();

  // Settings State Toggles (all saved as string 'true' or 'false')
  const [showHero, setShowHero] = useState('true');
  const [showAbout, setShowAbout] = useState('true');
  const [showProjects, setShowProjects] = useState('true');
  const [showSkills, setShowSkills] = useState('true');
  const [showCertifications, setShowCertifications] = useState('true');
  const [showMoments, setShowMoments] = useState('true');
  const [showResume, setShowResume] = useState('true');
  const [showTestimonials, setShowTestimonials] = useState('true');
  const [showContact, setShowContact] = useState('true');

  // Metadata SEO States
  const [siteTitle, setSiteTitle] = useState('Samyuktha Doddapineni | 3D Portfolio');
  const [metaDescription, setMetaDescription] = useState('B.Tech AI & ML interactive portfolio showcase.');

  // Alert State
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });
  const [isSaving, setIsSaving] = useState(false);

  const [prevSiteSettings, setPrevSiteSettings] = useState(null);

  if (siteSettings !== prevSiteSettings) {
    setPrevSiteSettings(siteSettings);
    if (siteSettings) {
      setShowHero(siteSettings.show_hero !== 'false' ? 'true' : 'false');
      setShowAbout(siteSettings.show_about !== 'false' ? 'true' : 'false');
      setShowProjects(siteSettings.show_projects !== 'false' ? 'true' : 'false');
      setShowSkills(siteSettings.show_skills !== 'false' ? 'true' : 'false');
      setShowCertifications(siteSettings.show_certifications !== 'false' ? 'true' : 'false');
      setShowMoments(siteSettings.show_moments !== 'false' ? 'true' : 'false');
      setShowResume(siteSettings.show_resume !== 'false' ? 'true' : 'false');
      setShowTestimonials(siteSettings.show_testimonials !== 'false' ? 'true' : 'false');
      setShowContact(siteSettings.show_contact !== 'false' ? 'true' : 'false');
      
      setSiteTitle(siteSettings.site_title || 'Samyuktha Doddapineni | 3D Portfolio');
      setMetaDescription(siteSettings.meta_description || 'B.Tech AI & ML interactive portfolio showcase.');
    }
  }

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setStatusMsg({ text: '', type: 'success' });

      const updatedSettings = {
        ...siteSettings,
        show_hero: showHero,
        show_about: showAbout,
        show_projects: showProjects,
        show_skills: showSkills,
        show_certifications: showCertifications,
        show_moments: showMoments,
        show_resume: showResume,
        show_testimonials: showTestimonials,
        show_contact: showContact,
        site_title: siteTitle,
        meta_description: metaDescription
      };

      await dbService.updateSiteSettings(updatedSettings);

      // Dynamically update document title client-side immediately
      document.title = siteTitle;

      setStatusMsg({ text: "Global settings and section visibilities saved successfully!", type: "success" });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Save failed: " + err.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const renderSectionToggle = (label, value, setter) => {
    const isVisible = value === 'true';
    return (
      <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between gap-4">
        <div className="space-y-0.5 text-left">
          <h4 className="text-xs font-bold text-white font-display uppercase tracking-wider">{label} Section</h4>
          <p className="text-[10px] text-gray-500 font-sans">Toggle public layout rendering visibility.</p>
        </div>

        <button
          type="button"
          onClick={() => setter(isVisible ? 'false' : 'true')}
          className={`
            py-1.5 px-3 rounded-lg text-[10px] font-bold font-display uppercase tracking-wider flex items-center gap-1 transition-all border
            ${isVisible
              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              : 'bg-red-950/20 border-red-500/30 text-red-400'}
          `}
        >
          {isVisible ? (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Visible</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hidden</span>
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-8 text-left animate-fade-in pb-16">
      
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-wider">
            Site Settings Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Toggle Sections & Configure SEO properties
          </span>
        </div>
      </div>

      {statusMsg.text && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-3 border ${statusMsg.type === 'success' ? 'bg-cyan-950/40 border-cyan-500/20 text-cyan-400' : 'bg-red-950/40 border-red-500/20 text-red-400'}`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-semibold">{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
        
        {/* Toggle Grid */}
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-6">
            <Settings className="w-5 h-5 text-cyan-400" />
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Section Render Visibilities
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderSectionToggle("Hero Home", showHero, setShowHero)}
            {renderSectionToggle("About Me", showAbout, setShowAbout)}
            {renderSectionToggle("Software Projects", showProjects, setShowProjects)}
            {renderSectionToggle("Skill Competencies", showSkills, setShowSkills)}
            {renderSectionToggle("Certifications & Badges", showCertifications, setShowCertifications)}
            {renderSectionToggle("Personal Highlights Moments", showMoments, setShowMoments)}
            {renderSectionToggle("Curriculum Vitae Resume", showResume, setShowResume)}
            {renderSectionToggle("Peer Testimonials Recommendations", showTestimonials, setShowTestimonials)}
            {renderSectionToggle("Contact Inbox Form", showContact, setShowContact)}
          </div>
        </GlassCard>

        {/* Search Engine Optimization properties */}
        <GlassCard glowColor="violet" className="p-6 border-white/5 bg-space-dark/85">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-6">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Search Engine Optimization (SEO)
            </h3>
          </div>

          <div className="space-y-4">
            {/* Title tag */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Document Title Tag (&lt;title&gt;)</label>
              <input
                type="text"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="Samyuktha Doddapineni | B.Tech AI & ML Portfolio"
                className="w-full text-xs font-semibold"
                required
              />
              <p className="text-[9px] text-gray-500">Visible on search queries and browser tab headings.</p>
            </div>

            {/* Meta description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Meta Description (&lt;meta name="description"&gt;)</label>
              <textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows="2"
                placeholder="A compelling, short search query description of your portfolio contents..."
                className="w-full text-xs"
                required
              />
              <p className="text-[9px] text-gray-500">Provide a concise overview for crawler indexing.</p>
            </div>
          </div>
        </GlassCard>

        {/* Global Save action */}
        <div className="pt-2 text-right">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-xs uppercase tracking-widest transition shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50"
          >
            {isSaving ? "Saving Configs..." : "Save Global Settings"}
          </button>
        </div>

      </form>

    </div>
  );
};

export default SettingsManager;
