import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import ImageCropper from '../../components/ImageCropper';
import { User, Upload, Trash2, CheckCircle2, AlertCircle, Sparkles, Plus, Trash } from 'lucide-react';

export const ProfileManager = () => {
  const { profile, education, refreshAllData } = useDb();

  // Profile Form States
  const [tagline, setTagline] = useState('');
  const [bio, setBio] = useState('');
  const [typewriterRolesText, setTypewriterRolesText] = useState('');
  const [email, setEmail] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Image Cropper States
  const [rawImageSrc, setRawImageSrc] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  // Education Timeline States
  const [eduList, setEduList] = useState([]);

  // Alert Banner states
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });
  const [isSaving, setIsSaving] = useState(false);

  const [prevProfile, setPrevProfile] = useState(null);
  const [prevEducation, setPrevEducation] = useState(null);

  if (profile !== prevProfile) {
    setPrevProfile(profile);
    if (profile) {
      setTagline(profile.tagline || '');
      setBio(profile.bio || '');
      setTypewriterRolesText(profile.typewriter_roles?.join(', ') || '');
      setEmail(profile.email || '');
      setGithub(profile.github || '');
      setLinkedin(profile.linkedin || '');
    }
  }

  if (education !== prevEducation) {
    setPrevEducation(education);
    if (education) {
      setEduList([...education].sort((a, b) => a.order - b.order));
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
    // Reset file input value so same file can trigger change again
    e.target.value = null;
  };

  const handleCropComplete = async (croppedBase64) => {
    try {
      setIsSaving(true);
      setShowCropper(false);
      
      // Upload cropped image
      await dbService.uploadProfilePhoto(croppedBase64);
      
      setStatusMsg({ text: "Profile picture uploaded and cropped successfully!", type: "success" });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Upload failed: " + err.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!window.confirm("Are you sure you want to revert to the default SD initials placeholder?")) return;
    try {
      setIsSaving(true);
      const updatedProfile = { ...profile, photo_url: '' };
      await dbService.updateProfile(updatedProfile);
      
      setStatusMsg({ text: "Profile photo deleted. Initials SD restored.", type: "success" });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Operation failed: " + err.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setStatusMsg({ text: '', type: 'success' });

      // Split roles by comma
      const parsedRoles = typewriterRolesText
        .split(',')
        .map(role => role.trim())
        .filter(role => role.length > 0);

      const updatedFields = {
        ...profile,
        tagline,
        bio,
        typewriter_roles: parsedRoles,
        email,
        github,
        linkedin
      };

      await dbService.updateProfile(updatedFields);
      setStatusMsg({ text: "Profile details updated successfully!", type: "success" });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Save failed: " + err.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  // Timeline Handlers
  const handleEduChange = (id, field, value) => {
    setEduList(prev => prev.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  const handleAddEdu = () => {
    const newEdu = {
      id: `edu-${Date.now()}`,
      degree: 'New Degree / Course',
      institution: 'Institution Name',
      score: 'CGPA or Percentage',
      year: `${new Date().getFullYear()}`,
      order: eduList.length
    };
    setEduList(prev => [...prev, newEdu]);
  };

  const handleDeleteEdu = (id) => {
    setEduList(prev => prev.filter(edu => edu.id !== id).map((e, idx) => ({ ...e, order: idx })));
  };

  const handleSaveEducation = async () => {
    try {
      setIsSaving(true);
      await dbService.updateEducation(eduList);
      setStatusMsg({ text: "Academic timeline updated successfully!", type: "success" });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Timeline save failed: " + err.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-10 text-left animate-fade-in pb-16">
      
      {/* Tab Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-wider">
            Profile & Biography Editor
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Admin Photo Manager & Bio Properties
          </span>
        </div>
      </div>

      {statusMsg.text && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-3 border ${statusMsg.type === 'success' ? 'bg-cyan-950/40 border-cyan-500/20 text-cyan-400' : 'bg-red-950/40 border-red-500/20 text-red-400'}`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-semibold">{statusMsg.text}</span>
        </div>
      )}

      {/* Interactive Canvas Cropper Dialog overlay */}
      {showCropper && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[440px]" onClick={(e) => e.stopPropagation()}>
            <ImageCropper
              imageSrc={rawImageSrc}
              aspectRatio="circle"
              onCropComplete={handleCropComplete}
              onCancel={() => setShowCropper(false)}
            />
          </div>
        </div>
      )}

      {/* Grid: Left Column (Photo & Timeline) | Right Column (Text Fields Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Photo Manager (Left col span 4) */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 text-center flex flex-col items-center">
            <h3 className="font-display font-bold text-sm text-white mb-6 border-b border-white/5 pb-2 w-full uppercase tracking-wider">
              Profile Photo
            </h3>

            {/* Circular Preview Area */}
            <div className="relative w-44 h-44 rounded-full p-[2px] bg-gradient-to-tr from-cyan-500 via-transparent to-violet-500 flex items-center justify-center mb-6 shadow-md">
              <div className="w-full h-full rounded-full bg-space-dark overflow-hidden flex items-center justify-center relative">
                {profile?.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-heading font-bold text-5xl text-gray-500">SD</span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 w-full">
              <label className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 text-xs font-semibold font-display uppercase tracking-widest cursor-pointer flex items-center justify-center gap-1.5 transition">
                <Upload className="w-4 h-4" />
                <span>Upload New File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {profile?.photo_url && (
                <button
                  onClick={handleDeletePhoto}
                  className="w-full py-2 px-3 rounded-lg bg-red-950/20 border border-red-500/30 text-red-400 hover:text-red-300 text-xs font-semibold font-display uppercase tracking-widest flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Photo</span>
                </button>
              )}
            </div>
            
            <p className="text-[10px] text-gray-500 mt-4 leading-normal">
              For best results, upload a square image. Built-in cropping adjusts centering client-side.
            </p>
          </GlassCard>
        </div>

        {/* Text biography details editor (Right col span 8) */}
        <div className="lg:col-span-8">
          <GlassCard glowColor="violet" className="p-6 border-white/5 bg-space-dark/85">
            <h3 className="font-display font-bold text-sm text-white mb-6 border-b border-white/5 pb-2 uppercase tracking-wider">
              Profile Metadata
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              
              {/* Typewriter looping roles */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Typewriter cycling roles (Comma Separated)
                </label>
                <input
                  type="text"
                  value={typewriterRolesText}
                  onChange={(e) => setTypewriterRolesText(e.target.value)}
                  placeholder="AI & ML Engineer, Software Developer, Data Science Enthusiast"
                  className="w-full text-xs font-medium"
                  required
                />
                <p className="text-[10px] text-gray-500">Separate multiple looping titles with a comma.</p>
              </div>

              {/* Tagline / Objective */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Hero Section Tagline</label>
                <textarea
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  rows="2"
                  placeholder="Objective summary shown under typewriter title..."
                  className="w-full text-xs"
                  required
                />
              </div>

              {/* Extended bio */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Extended Bio (About Section)</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows="4"
                  placeholder="Detailed biography visible inside About Card..."
                  className="w-full text-xs"
                  required
                />
              </div>

              {/* Contact coordinates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Administrative Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">LinkedIn URL</label>
                  <input
                    type="text"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">GitHub Account URL</label>
                  <input
                    type="text"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    className="w-full text-xs font-mono"
                  />
                </div>
              </div>

              {/* Save profile actions */}
              <div className="pt-4 border-t border-white/5 text-right">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-xs uppercase tracking-widest transition"
                >
                  {isSaving ? "Saving Profiles..." : "Save Profile Details"}
                </button>
              </div>

            </form>
          </GlassCard>
        </div>

      </div>

      {/* Education Timeline Manager Section */}
      <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85">
        <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
          <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
            <User className="w-5 h-5 text-cyan-400" /> Academic Timeline Manager
          </h3>
          <button
            onClick={handleAddEdu}
            className="py-1 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1 transition"
          >
            <Plus className="w-4 h-4" /> Add Timeline Entry
          </button>
        </div>

        {/* Education Timeline Entry Rows */}
        <div className="space-y-5">
          {eduList.map((edu, idx) => (
            <div
              key={edu.id}
              className="p-4 rounded-xl border border-white/5 bg-white/[0.02] grid grid-cols-1 md:grid-cols-12 gap-4 items-end relative group"
            >
              {/* Row index label */}
              <div className="absolute top-2 left-3 text-[9px] font-bold text-gray-600 font-display">
                ENTRY #{idx + 1}
              </div>

              {/* Timeline Entry degree name */}
              <div className="md:col-span-3 space-y-1 text-left">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Degree / qualification</label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => handleEduChange(edu.id, 'degree', e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-space-black"
                />
              </div>

              {/* Institution */}
              <div className="md:col-span-4 space-y-1 text-left">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Institution name</label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => handleEduChange(edu.id, 'institution', e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-space-black"
                />
              </div>

              {/* Result Score */}
              <div className="md:col-span-2 space-y-1 text-left">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Score / Score (CGPA)</label>
                <input
                  type="text"
                  value={edu.score}
                  onChange={(e) => handleEduChange(edu.id, 'score', e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-space-black"
                />
              </div>

              {/* Duration Years */}
              <div className="md:col-span-2 space-y-1 text-left">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Academic duration</label>
                <input
                  type="text"
                  value={edu.year}
                  onChange={(e) => handleEduChange(edu.id, 'year', e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-space-black"
                />
              </div>

              {/* Delete action */}
              <div className="md:col-span-1 flex items-center justify-end">
                <button
                  onClick={() => handleDeleteEdu(edu.id)}
                  className="p-2 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-950/40 hover:text-red-300 transition"
                  title="Remove Entry"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {eduList.length === 0 && (
            <p className="text-xs text-gray-500 py-6 text-center">Timeline entries empty. Add education courses above.</p>
          )}

          {/* Timeline save action */}
          <div className="pt-4 border-t border-white/5 text-right">
            <button
              onClick={handleSaveEducation}
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-xs uppercase tracking-widest transition"
            >
              {isSaving ? "Updating Timelines..." : "Save Timeline Changes"}
            </button>
          </div>
        </div>
      </GlassCard>

    </div>
  );
};

export default ProfileManager;
