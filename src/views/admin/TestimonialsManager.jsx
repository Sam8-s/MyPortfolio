import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import ImageCropper from '../../components/ImageCropper';
import { MessageSquarePlus, Plus, Edit3, Trash2, Check, X, Upload } from 'lucide-react';

export const TestimonialsManager = () => {
  const { testimonials, refreshAllData } = useDb();

  // Mode: 'list', 'create', 'edit'
  const [viewMode, setViewMode] = useState('list');
  const [selectedTest, setSelectedTest] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [text, setText] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [visible, setVisible] = useState(true);

  // File Cropper states
  const [rawImageSrc, setRawImageSrc] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  // Operation States
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenCreate = () => {
    setName('');
    setRole('');
    setCompany('');
    setText('');
    setPhotoUrl('');
    setVisible(true);
    setViewMode('create');
  };

  const handleOpenEdit = (item) => {
    setSelectedTest(item);
    setName(item.name);
    setRole(item.role);
    setCompany(item.company || '');
    setText(item.text);
    setPhotoUrl(item.photo_url || '');
    setVisible(item.visible !== false);
    setViewMode('edit');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleCropComplete = (croppedBase64) => {
    setPhotoUrl(croppedBase64);
    setShowCropper(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name || !role || !text) {
      alert("Name, role/position and testimonial text are required.");
      return;
    }

    try {
      setIsSaving(true);
      
      const payload = {
        name,
        role,
        company,
        text,
        photo_url: photoUrl,
        visible
      };

      if (viewMode === 'create') {
        await dbService.createTestimonial(payload);
      } else if (viewMode === 'edit' && selectedTest) {
        await dbService.updateTestimonial(selectedTest.id, payload);
      }

      setViewMode('list');
      await refreshAllData();
    } catch (err) {
      alert("Save failed: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this testimonial?")) return;
    try {
      setIsSaving(true);
      await dbService.deleteTestimonial(id);
      await refreshAllData();
    } catch (err) {
      alert("Delete failed: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 text-left animate-fade-in pb-16">
      
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-wider">
            Testimonials Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Admin peer reviews CRUD
          </span>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Testimonial
          </button>
        )}
      </div>

      {/* Image Crop modal overlay */}
      {showCropper && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[440px]" onClick={(e) => e.stopPropagation()}>
            <ImageCropper
              imageSrc={rawImageSrc}
              aspectRatio="circle" // testimonial avatars are standard circular frames
              onCropComplete={handleCropComplete}
              onCancel={() => setShowCropper(false)}
            />
          </div>
        </div>
      )}

      {/* 1. Testimonial List table rows */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {testimonials.length > 0 ? (
            testimonials.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative"
              >
                <div className="flex items-center gap-4 text-left">
                  {/* Photo thumbnail */}
                  <div className="w-10 h-10 rounded-full bg-space-black border border-white/10 overflow-hidden shrink-0 flex items-center justify-center font-heading font-bold text-gray-500">
                    {item.photo_url ? (
                      <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      item.name.charAt(0)
                    )}
                  </div>
                  
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-white">
                      {item.name} <span className="text-[10px] text-gray-500 font-sans font-medium">({item.role}{item.company ? ` @ ${item.company}` : ''})</span>
                    </h4>
                    <p className="text-[11px] text-gray-400 line-clamp-1 italic font-sans">"{item.text}"</p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:border-violet-500/20 transition"
                    title="Edit Details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded bg-red-950/10 border border-red-500/20 text-red-400 hover:bg-red-950/30 transition"
                    title="Delete Review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 py-8 text-center font-display">No testimonials listed yet.</p>
          )}
        </div>
      )}

      {/* 2. Create / Edit Form view */}
      {(viewMode === 'create' || viewMode === 'edit') && (
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 max-w-2xl">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-cyan-400" />
              {viewMode === 'create' ? 'Add Peer Testimonial' : 'Edit Testimonial Details'}
            </h3>
            <button
              onClick={() => setViewMode('list')}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Photo Crop inputs */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Recommender Avatar</label>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-space-black border border-white/10 overflow-hidden flex items-center justify-center font-heading font-black text-gray-500 shrink-0">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span>A</span>
                  )}
                </div>

                <label className="py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-semibold font-display uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition">
                  <Upload className="w-4 h-4" />
                  <span>Choose Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {/* Name */}
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">FullName</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Ramesh Kumar"
                  className="w-full text-xs"
                  required
                />
              </div>

              {/* Role */}
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Role / Designation</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Professor (CSE)"
                  className="w-full text-xs"
                  required
                />
              </div>

              {/* Company */}
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Company / Institution</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. JNTUH"
                  className="w-full text-xs"
                />
              </div>
            </div>

            {/* Testimonial Text */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Recommendation Quote text</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows="4"
                placeholder="Write the full testimonial description..."
                className="w-full text-xs font-sans"
                required
              />
            </div>

            {/* Visible toggle */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="visible"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 text-cyan-500 focus:ring-0 cursor-pointer bg-white/5"
              />
              <label htmlFor="visible" className="text-xs font-bold text-gray-300 font-display uppercase tracking-wider cursor-pointer">
                Render inside Testimonial Carousel
              </label>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-white/5 flex gap-3 justify-end mt-6">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="py-2 px-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-bold text-xs uppercase tracking-widest transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="py-2 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-xs uppercase tracking-widest transition flex items-center gap-1"
              >
                <Check className="w-4 h-4" />
                <span>{isSaving ? "Saving..." : "Save Testimonial"}</span>
              </button>
            </div>

          </form>
        </GlassCard>
      )}

    </div>
  );
};

export default TestimonialsManager;
