import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { FileText, Download, Briefcase, GraduationCap, Code, Eye, FileUp } from 'lucide-react';

export const Resume = () => {
  const { resumePdf, education } = useDb();

  return (
    <section id="resume" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          MY RESUME
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          Review Curriculum Vitae & Download
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto items-stretch">
        
        {/* Column 1: Beautiful interactive resume summary card */}
        <div className="lg:col-span-7 flex">
          <GlassCard glowColor="cyan" className="p-6 flex flex-col justify-between w-full border-white/5 bg-space-dark/80 relative overflow-hidden">
            <div className="space-y-6">
              {/* Card Title */}
              <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                <FileText className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display font-bold text-lg text-white">Interactive Summary</h3>
              </div>

              {/* Objective */}
              <div className="space-y-2">
                <h4 className="text-xs font-heading font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" /> Career Objective
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  "Motivated B.Tech (AI-ML) student passionate about programming and real-world ML applications. Seeking to apply software development and artificial intelligence skills in collaborative environments."
                </p>
              </div>

              {/* Education */}
              <div className="space-y-3">
                <h4 className="text-xs font-heading font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" /> Education Highlights
                </h4>
                <div className="space-y-2.5">
                  {education.map((edu, idx) => {
                    const borderGlow = idx % 2 === 0 ? 'border-cyan-500/20' : 'border-violet-500/20';
                    return (
                      <div key={edu.id || idx} className={`pl-3 border-l-2 ${borderGlow} text-xs space-y-0.5`}>
                        <h5 className="font-semibold text-white">{edu.degree}</h5>
                        <p className="text-gray-400">{edu.institution} • {edu.score} ({edu.year})</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* High-level Tech stack summaries */}
              <div className="space-y-3">
                <h4 className="text-xs font-heading font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5" /> Key Tech Domains
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[9px] font-semibold bg-white/5 border border-white/10 text-cyan-400 px-2 py-0.5 rounded">Python & Java</span>
                  <span className="text-[9px] font-semibold bg-white/5 border border-white/10 text-violet-400 px-2 py-0.5 rounded">Machine Learning & XGBoost</span>
                  <span className="text-[9px] font-semibold bg-white/5 border border-white/10 text-cyan-400 px-2 py-0.5 rounded">Streamlit & Web Scraping</span>
                  <span className="text-[9px] font-semibold bg-white/5 border border-white/10 text-violet-400 px-2 py-0.5 rounded">SQL, DBMS & OOPs</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 text-[10px] text-gray-500">
              Update details or sync changes directly inside the bio managers.
            </div>
          </GlassCard>
        </div>

        {/* Column 2: Uploaded PDF viewer and download trigger */}
        <div className="lg:col-span-5 flex">
          <GlassCard glowColor="violet" className="p-6 flex flex-col justify-between w-full border-white/5 bg-space-dark/80 relative text-center">
            
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="font-display font-bold text-lg text-white">PDF Document</h3>
                <span className="text-[9px] font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
                  OFFLINE CV
                </span>
              </div>

              {resumePdf ? (
                // PDF Document uploaded preview layout
                <div className="space-y-6 py-4 flex flex-col items-center">
                  <div className="relative w-20 h-20 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 animate-pulse">
                    <FileText className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-white">Resume Document Loaded</h4>
                    <p className="text-xs text-gray-500">Formats accepted: PDF, standard media</p>
                  </div>

                  {/* Open in new tab link */}
                  <a
                    href={resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview PDF in New Tab
                  </a>
                </div>
              ) : (
                // Placeholder if no PDF has been uploaded yet
                <div className="space-y-4 py-8 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-gray-500">
                    <FileUp className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-gray-400">No PDF uploaded yet</h4>
                    <p className="text-[10px] text-gray-500 max-w-[200px] mx-auto">
                      Use the Admin settings at <code className="text-cyan-400">/admin</code> to upload a PDF file.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* CTA action buttons */}
            <div className="space-y-3">
              {resumePdf ? (
                <a
                  href={resumePdf}
                  download="Samyuktha_Doddapineni_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-semibold text-sm shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume PDF</span>
                </a>
              ) : (
                <button
                  onClick={() => alert("Upload a PDF inside the Resume section of your Admin dashboard to activate downloads!")}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 font-semibold text-sm flex items-center justify-center gap-2 cursor-not-allowed transition"
                >
                  <Download className="w-4 h-4 text-gray-500" />
                  <span>Download Resume PDF</span>
                </button>
              )}
            </div>
            
          </GlassCard>
        </div>

      </div>
    </section>
  );
};

export default Resume;
