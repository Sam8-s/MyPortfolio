import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import ImageCropper from '../../components/ImageCropper';
import { Camera, Plus, Edit3, Trash2, Check, X, Upload, Calendar, EyeOff } from 'lucide-react';

export const MomentsManager = () => {
  const { moments, categories, refreshAllData } = useDb();

  // Sub-views: 'list', 'create', 'edit'
  const [viewMode, setViewMode] = useState('list');
  const [selectedMoment, setSelectedMoment] = useState(null);

  // Form Fields
  const [photoUrl, setPhotoUrl] = useState(''); // Holds base64 cropped output
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Hackathon');
  const [date, setDate] = useState('');
  const [visible, setVisible] = useState(true);

  // File Cropper states
  const [rawImageSrc, setRawImageSrc] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  // Operation States
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenCreate = () => {
    setPhotoUrl('');
    setCaption('');
    setCategory(categories[0]?.name || 'Hackathon');
    setDate(new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
    setVisible(true);
    setViewMode('create');
  };

  const handleOpenEdit = (moment) => {
    setSelectedMoment(moment);
    setPhotoUrl(moment.photo_url);
    setCaption(moment.caption);
    setCategory(moment.category);
    setDate(moment.date || '');
    setVisible(moment.visible !== false);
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
    if (!photoUrl) {
      alert("Please upload and crop a moment image before saving.");
      return;
    }
    if (!caption) {
      alert("A brief caption is required.");
      return;
    }

    try {
      setIsSaving(true);
      
      const payload = {
        photo_url: photoUrl,
        caption,
        category,
        date,
        visible
      };

      if (viewMode === 'create') {
        await dbService.createMoment(payload);
      } else if (viewMode === 'edit' && selectedMoment) {
        await dbService.updateMoment(selectedMoment.id, payload);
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
    if (!window.confirm("Are you sure you want to delete this moment?")) return;
    try {
      setIsSaving(true);
      await dbService.deleteMoment(id);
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
            Moments Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Admin personal visual diary
          </span>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Moment Item
          </button>
        )}
      </div>

      {/* Interactive Crop Modal overlay */}
      {showCropper && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[440px]" onClick={(e) => e.stopPropagation()}>
            <ImageCropper
              imageSrc={rawImageSrc}
              aspectRatio="landscape" // Standard 4:3 landscape ratio crop
              onCropComplete={handleCropComplete}
              onCancel={() => setShowCropper(false)}
            />
          </div>
        </div>
      )}

      {/* 1. Moments List View */}
      {viewMode === 'list' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {moments.length > 0 ? (
            moments.map((item, idx) => (
              <GlassCard
                key={item.id || idx}
                glowColor={idx % 2 === 0 ? 'cyan' : 'violet'}
                className="p-4 border-white/5 bg-space-dark/85 flex flex-col justify-between"
              >
                {/* Photo thumbnail */}
                <div className="relative rounded-xl overflow-hidden bg-space-black h-40">
                  <img
                    src={item.photo_url}
                    alt={item.caption}
                    className="w-full h-full object-cover"
                  />
                  {item.visible === false && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-gray-400 gap-1 text-[10px] uppercase font-bold tracking-wider">
                      <EyeOff className="w-4.5 h-4.5 text-red-400" /> Hidden
                    </div>
                  )}

                  {/* Category overlay */}
                  <span className="absolute top-2 left-2 text-[9px] font-bold font-display uppercase bg-cyan-950/80 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded">
                    {item.category}
                  </span>
                </div>

                {/* Text and actions */}
                <div className="pt-3 space-y-3">
                  <p className="text-gray-300 text-xs font-sans leading-relaxed line-clamp-2 min-h-[32px]">{item.caption}</p>
                  
                  <div className="flex justify-between items-center text-[10px] text-gray-500 border-t border-white/5 pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-violet-400" />
                      {item.date || 'Recent'}
                    </span>

                    {/* Operations */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
                        title="Edit Details"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1 rounded bg-red-950/10 text-red-400 hover:bg-red-950/30 transition"
                        title="Delete Moment"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-gray-500 font-display text-xs">
              No moments created yet. Click "+ Add Moment Item" to start your campus visual diary!
            </div>
          )}
        </div>
      )}

      {/* 2. Create / Edit Form View */}
      {(viewMode === 'create' || viewMode === 'edit') && (
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 max-w-2xl">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <Camera className="w-5 h-5 text-cyan-400" />
              {viewMode === 'create' ? 'Add Moment Item' : 'Edit Moment Details'}
            </h3>
            <button
              onClick={() => setViewMode('list')}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Image Uploader & Thumbnail preview */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Moment Image</label>
              
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Square crop preview box */}
                <div className="w-48 h-32 rounded-xl bg-space-black border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[10px] text-gray-600 font-display">NO IMAGE SELECTED</span>
                  )}
                </div>

                {/* Upload Action */}
                <div className="space-y-2 text-left">
                  <label className="py-2 px-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-semibold font-display uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5 transition">
                    <Upload className="w-4 h-4" />
                    <span>Select & Crop Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[9px] text-gray-500 leading-normal max-w-xs">
                    Select a photo. Built-in cropper enforces 4:3 aspect ratio fits inside masonry layouts.
                  </p>
                </div>
              </div>
            </div>

            {/* Caption */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Brief Caption</label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Attending the campus JNTUH Data Science coding hackathon..."
                className="w-full text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Category selector */}
              <div className="space-y-1.5 flex flex-col justify-end">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Category Tag</label>
                <div className="flex flex-col gap-2">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs"
                  >
                    {categories.length === 0 && (
                      <option value="" disabled className="bg-space-dark text-white">No categories saved. Add one below.</option>
                    )}
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.name} className="bg-space-dark text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="new-category-input"
                      placeholder="Add custom category..."
                      className="flex-1 text-xs py-1.5 px-3 focus:border-cyan-400 focus:shadow-[0_0_8px_rgba(6,182,212,0.2)] bg-white/5 border border-white/10 rounded-lg text-white"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const input = document.getElementById('new-category-input');
                        const val = input?.value?.trim();
                        if (!val) {
                          alert('Please enter a category name.');
                          return;
                        }
                        if (categories.some(c => c.name.toLowerCase() === val.toLowerCase())) {
                          alert('Category already exists.');
                          return;
                        }
                        try {
                          setIsSaving(true);
                          await dbService.createMomentCategory({
                            name: val,
                            color_accent: 'cyan',
                            order: categories.length
                          });
                          if (input) input.value = '';
                          await refreshAllData();
                          setCategory(val);
                        } catch (err) {
                          alert('Failed to save category: ' + err.message);
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider transition"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1.5 flex flex-col justify-between">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Date / Time period</label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="e.g. Oct 2025"
                  className="w-full text-xs font-mono py-1.5 px-3"
                  required
                />
              </div>
            </div>

            {/* Visibility Toggle */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="visible"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 text-cyan-500 focus:ring-0 cursor-pointer bg-white/5"
              />
              <label htmlFor="visible" className="text-xs font-bold text-gray-300 font-display uppercase tracking-wider cursor-pointer">
                Visible inside Portfolio gallery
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
                <span>{isSaving ? "Saving..." : "Save Moment"}</span>
              </button>
            </div>

          </form>
        </GlassCard>
      )}

    </div>
  );
};

export default MomentsManager;
