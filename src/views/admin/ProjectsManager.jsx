import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { FolderGit2, Plus, Edit3, Trash2, ArrowUp, ArrowDown, Check, X, Star, Sparkles } from 'lucide-react';

export const ProjectsManager = () => {
  const { projects, refreshAllData } = useDb();

  // Active sub-views: 'list', 'create', 'edit'
  const [viewMode, setViewMode] = useState('list');
  const [selectedProj, setSelectedProj] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [featured, setFeatured] = useState(true);

  // Operation States
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenCreate = () => {
    setTitle('');
    setDescription('');
    setTechStackText('');
    setGithubUrl('');
    setLiveUrl('');
    setFeatured(true);
    setViewMode('create');
  };

  const handleOpenEdit = (proj) => {
    setSelectedProj(proj);
    setTitle(proj.title);
    setDescription(proj.description);
    setTechStackText(proj.tech_stack?.join(', ') || '');
    setGithubUrl(proj.github_url || '');
    setLiveUrl(proj.live_url || '');
    setFeatured(proj.featured !== undefined ? proj.featured : true);
    setViewMode('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      alert("Please provide both a project title and description.");
      return;
    }

    try {
      setIsSaving(true);
      
      const parsedTech = techStackText
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const projectPayload = {
        title,
        description,
        tech_stack: parsedTech,
        github_url: githubUrl,
        live_url: liveUrl,
        featured
      };

      if (viewMode === 'create') {
        await dbService.createProject(projectPayload);
      } else if (viewMode === 'edit' && selectedProj) {
        await dbService.updateProject(selectedProj.id, projectPayload);
      }

      setViewMode('list');
      await refreshAllData();
    } catch (err) {
      alert("Failed to save project: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      setIsSaving(true);
      await dbService.deleteProject(id);
      await refreshAllData();
    } catch (err) {
      alert("Delete failed: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMove = async (index, direction) => {
    const list = [...projects].sort((a, b) => a.order - b.order);
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIdx < 0 || targetIdx >= list.length) return;

    // Swap order values
    const temp = list[index].order;
    list[index].order = list[targetIdx].order;
    list[targetIdx].order = temp;

    try {
      setIsSaving(true);
      await dbService.reorderProjects(list);
      await refreshAllData();
    } catch (err) {
      alert("Reorder failed: " + err.message);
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
            Projects Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Create, Edit & Reorder Cards
          </span>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Project Card
          </button>
        )}
      </div>

      {/* 1. Projects List Panel */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {projects.length > 0 ? (
            [...projects].sort((a, b) => a.order - b.order).map((proj, idx) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative"
              >
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center gap-2">
                    <FolderGit2 className="w-4 h-4 text-cyan-400" />
                    <h4 className="text-sm font-semibold text-white">{proj.title}</h4>
                    {proj.featured && (
                      <span className="flex items-center gap-0.5 text-[8px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                        <Star className="w-2.5 h-2.5 fill-cyan-400 text-cyan-400" /> FEATURED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1">{proj.description}</p>
                  
                  {/* Tech stack tags preview */}
                  <div className="flex flex-wrap gap-1">
                    {proj.tech_stack?.map((tech, tIdx) => (
                      <span key={tIdx} className="text-[8px] font-mono bg-white/5 border border-white/10 text-gray-400 px-1.5 py-0.2 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Operations & ordering buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {/* Move Up/Down buttons */}
                  <button
                    onClick={() => handleMove(idx, 'up')}
                    disabled={idx === 0 || isSaving}
                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:border-cyan-500/20 disabled:opacity-30 disabled:pointer-events-none transition"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMove(idx, 'down')}
                    disabled={idx === projects.length - 1 || isSaving}
                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:border-cyan-500/20 disabled:opacity-30 disabled:pointer-events-none transition"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Edit/Delete triggers */}
                  <button
                    onClick={() => handleOpenEdit(proj)}
                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:border-violet-500/20 transition ml-2"
                    title="Edit Details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(proj.id)}
                    className="p-1.5 rounded bg-red-950/10 border border-red-500/20 text-red-400 hover:bg-red-950/30 transition"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 py-8 text-center font-display">No projects created yet.</p>
          )}
        </div>
      )}

      {/* 2. Create / Edit Form Views */}
      {(viewMode === 'create' || viewMode === 'edit') && (
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-cyan-400" />
              {viewMode === 'create' ? 'Add Project Card' : 'Edit Project Details'}
            </h3>
            <button
              onClick={() => setViewMode('list')}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Project Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Project Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Stock Price Direction Predictor"
                className="w-full text-xs"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                placeholder="Write a concise overview..."
                className="w-full text-xs"
                required
              />
            </div>

            {/* Tech Stack comma tags */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Tech Stack Tags (Comma Separated)
              </label>
              <input
                type="text"
                value={techStackText}
                onChange={(e) => setTechStackText(e.target.value)}
                placeholder="Python, XGBoost, Pandas-ta, Streamlit"
                className="w-full text-xs"
              />
              <p className="text-[9px] text-gray-500">Separate languages/frameworks with a comma.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* GitHub */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">GitHub Repository URL</label>
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full text-xs font-mono"
                />
              </div>

              {/* Live Preview */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Live Preview URL (Optional)</label>
                <input
                  type="text"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs font-mono"
                />
              </div>
            </div>

            {/* Featured toggle */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 text-cyan-500 focus:ring-0 cursor-pointer bg-white/5"
              />
              <label htmlFor="featured" className="text-xs font-bold text-gray-300 font-display uppercase tracking-wider cursor-pointer">
                Highlight as Featured Project
              </label>
            </div>

            {/* Form actions */}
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
                <span>{isSaving ? "Saving..." : "Save Project"}</span>
              </button>
            </div>

          </form>
        </GlassCard>
      )}

    </div>
  );
};

export default ProjectsManager;
