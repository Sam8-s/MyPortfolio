import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { Award, Plus, Edit3, Trash2, Check, X } from 'lucide-react';

export const CertificationsManager = () => {
  const { certifications, refreshAllData } = useDb();

  // Mode: 'list', 'create', 'edit'
  const [viewMode, setViewMode] = useState('list');
  const [selectedCert, setSelectedCert] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [date, setDate] = useState('');
  const [url, setUrl] = useState('');

  // Operation States
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenCreate = () => {
    setTitle('');
    setOrganization('');
    setDate('');
    setUrl('');
    setViewMode('create');
  };

  const handleOpenEdit = (cert) => {
    setSelectedCert(cert);
    setTitle(cert.title);
    setOrganization(cert.organization);
    setDate(cert.date || '');
    setUrl(cert.url || '');
    setViewMode('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title || !organization) {
      alert("Certificate title and issuing organization are required.");
      return;
    }

    try {
      setIsSaving(true);
      
      const payload = {
        title,
        organization,
        date,
        url
      };

      if (viewMode === 'create') {
        await dbService.createCertification(payload);
      } else if (viewMode === 'edit' && selectedCert) {
        await dbService.updateCertification(selectedCert.id, payload);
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
    if (!window.confirm("Are you sure you want to delete this certification?")) return;
    try {
      setIsSaving(true);
      await dbService.deleteCertification(id);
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
            Certifications Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Admin achievements & course badges CRUD
          </span>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Certificate Badge
          </button>
        )}
      </div>

      {/* 1. Certifications List view */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {certifications.length > 0 ? (
            certifications.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${idx % 2 === 0 ? 'bg-cyan-500/10 text-cyan-400' : 'bg-violet-500/10 text-violet-400'}`}>
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-heading font-bold">{item.organization} • {item.date}</p>
                  </div>
                </div>

                {/* Operations */}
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
                    title="Delete Certificate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 py-8 text-center font-display">No certifications listed yet.</p>
          )}
        </div>
      )}

      {/* 2. Create / Edit Form view */}
      {(viewMode === 'create' || viewMode === 'edit') && (
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 max-w-xl">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" />
              {viewMode === 'create' ? 'Add Certification' : 'Edit Certification Details'}
            </h3>
            <button
              onClick={() => setViewMode('list')}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Certification Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Certificate Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Introduction to Generative AI Course Badge"
                className="w-full text-xs"
                required
              />
            </div>

            {/* Issuing Organization */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Issuing Organization</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Google Cloud, Deloitte, GeeksforGeeks"
                className="w-full text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Issue Date</label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="e.g. Oct 2025"
                  className="w-full text-xs font-mono"
                  required
                />
              </div>

              {/* URL */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Credential Link URL (Optional)</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs font-mono"
                />
              </div>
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
                <span>{isSaving ? "Saving..." : "Save Certificate"}</span>
              </button>
            </div>

          </form>
        </GlassCard>
      )}

    </div>
  );
};

export default CertificationsManager;
