import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { FileText, Upload, Trash2, CheckCircle2, AlertCircle, Eye } from 'lucide-react';

export const ResumeManager = () => {
  const { resumePdf, refreshAllData } = useDb();

  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Enforce PDF format validation
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setStatusMsg({ text: "Error: Please upload a valid PDF document.", type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setIsSaving(true);
        setStatusMsg({ text: '', type: 'success' });

        // Save PDF file as base64 string inside database driver
        await dbService.updateResumePdf(reader.result);

        setStatusMsg({ text: "Resume PDF uploaded successfully!", type: 'success' });
        await refreshAllData();
      } catch (err) {
        setStatusMsg({ text: "Upload failed: " + err.message, type: 'error' });
      } finally {
        setIsSaving(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete the uploaded Resume PDF?")) return;
    try {
      setIsSaving(true);
      setStatusMsg({ text: '', type: 'success' });

      await dbService.updateResumePdf('');

      setStatusMsg({ text: "Resume PDF deleted successfully.", type: 'success' });
      await refreshAllData();
    } catch (err) {
      setStatusMsg({ text: "Delete failed: " + err.message, type: 'error' });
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
            Resume PDF Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Upload & Preview Curriculum Vitae
          </span>
        </div>
      </div>

      {statusMsg.text && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-3 border ${statusMsg.type === 'success' ? 'bg-cyan-950/40 border-cyan-500/20 text-cyan-400' : 'bg-red-950/40 border-red-500/20 text-red-400'}`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-semibold">{statusMsg.text}</span>
        </div>
      )}

      {/* Grid: Left Column (Upload Box) | Right Column (Preview PDF Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* File Uploader Container */}
        <div className="lg:col-span-5 space-y-6">
          <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 text-center flex flex-col items-center">
            <h3 className="font-display font-bold text-sm text-white mb-6 border-b border-white/5 pb-2 w-full uppercase tracking-wider">
              Upload CV Attachment
            </h3>

            {/* Standard PDF badge representation */}
            <div className="relative w-24 h-24 rounded-2xl bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-gray-500 mb-6">
              <FileText className={`w-12 h-12 ${resumePdf ? 'text-cyan-400 animate-pulse' : 'text-gray-600'}`} />
            </div>

            <div className="flex flex-col gap-3 w-full">
              <label className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 text-xs font-semibold font-display uppercase tracking-widest cursor-pointer flex items-center justify-center gap-1.5 transition">
                <Upload className="w-4 h-4" />
                <span>{isSaving ? "Uploading File..." : "Choose PDF Document"}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isSaving}
                />
              </label>

              {resumePdf && (
                <button
                  onClick={handleDelete}
                  disabled={isSaving}
                  className="w-full py-2 px-3 rounded-lg bg-red-950/20 border border-red-500/30 text-red-400 hover:text-red-300 text-xs font-semibold font-display uppercase tracking-widest flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete PDF</span>
                </button>
              )}
            </div>

            <p className="text-[10px] text-gray-500 mt-4 leading-normal">
              File upload must be in PDF format. This document is linked directly to the "Download Resume" triggers inside the Hero and Resume portfolio pages.
            </p>
          </GlassCard>
        </div>

        {/* Live Document Preview panel */}
        <div className="lg:col-span-7 h-full">
          <GlassCard glowColor="violet" className="p-6 border-white/5 bg-space-dark/85 flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-6">
                <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider">
                  Live Preview Container
                </h3>
                {resumePdf && (
                  <a
                    href={resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Fullscreen View
                  </a>
                )}
              </div>

              {resumePdf ? (
                // PDF document iframe preview
                <div className="w-full h-[360px] rounded-xl overflow-hidden bg-space-black border border-white/5 relative">
                  <iframe
                    src={resumePdf}
                    title="Resume PDF Preview"
                    width="100%"
                    height="100%"
                    className="border-none"
                  />
                </div>
              ) : (
                // Placeholder
                <div className="w-full h-[360px] rounded-xl bg-white/[0.01] border border-dashed border-white/5 flex flex-col items-center justify-center text-gray-600 gap-2">
                  <FileText className="w-10 h-10 text-gray-700" />
                  <span className="text-[11px] font-display uppercase tracking-widest">Preview Unconfigured</span>
                  <p className="text-[10px] text-gray-500 max-w-[220px] text-center mt-1">
                    Upload a PDF document in the upload box to mount a preview container.
                  </p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default ResumeManager;
