import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import { dbService } from '../../services/dbService';
import GlassCard from '../../components/GlassCard';
import { Dumbbell, Plus, Edit3, Trash2, Check, X, Sliders } from 'lucide-react';

export const SkillsManager = () => {
  const { skills, refreshAllData } = useDb();

  // Active states: 'list', 'create', 'edit'
  const [viewMode, setViewMode] = useState('list');
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Programming Languages');
  const [customCategory, setCustomCategory] = useState('');
  const [showCustomCat, setShowCustomCat] = useState(false);
  const [proficiency, setProficiency] = useState(4);

  // Operation States
  const [isSaving, setIsSaving] = useState(false);

  // Default dropdown category options
  const defaultCategories = [
    'Programming Languages',
    'Web Development',
    'Data & AI',
    'Data Engineering',
    'Tools & APIs',
    'Soft Skills'
  ];

  // Retrieve unique categories currently in database
  const activeCategories = Array.from(
    new Set([...defaultCategories, ...skills.map(s => s.category)])
  );

  const handleOpenCreate = () => {
    setName('');
    setCategory(activeCategories[0] || 'Programming Languages');
    setCustomCategory('');
    setShowCustomCat(false);
    setProficiency(4);
    setViewMode('create');
  };

  const handleOpenEdit = (skill) => {
    setSelectedSkill(skill);
    setName(skill.name);
    setCategory(skill.category);
    setCustomCategory('');
    setShowCustomCat(false);
    setProficiency(skill.proficiency);
    setViewMode('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name) {
      alert("Skill name is required.");
      return;
    }

    try {
      setIsSaving(true);
      
      const finalCategory = showCustomCat && customCategory.trim()
        ? customCategory.trim()
        : category;

      const skillPayload = {
        name,
        category: finalCategory,
        proficiency: parseInt(proficiency)
      };

      if (viewMode === 'create') {
        await dbService.createSkill(skillPayload);
      } else if (viewMode === 'edit' && selectedSkill) {
        await dbService.updateSkill(selectedSkill.id, skillPayload);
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
    if (!window.confirm("Are you sure you want to delete this skill?")) return;
    try {
      setIsSaving(true);
      await dbService.deleteSkill(id);
      await refreshAllData();
    } catch (err) {
      alert("Delete failed: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Group database skills by category
  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <div className="space-y-8 text-left animate-fade-in pb-16">
      
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-wider">
            Skills Manager
          </h2>
          <span className="text-[10px] text-gray-500 font-heading tracking-widest uppercase">
            Admin skill competencies list
          </span>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={handleOpenCreate}
            className="py-1.5 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Skill Entry
          </button>
        )}
      </div>

      {/* 1. Skills List grouped by sub-headers */}
      {viewMode === 'list' && (
        <div className="space-y-8">
          {Object.entries(skillsByCategory).length > 0 ? (
            Object.entries(skillsByCategory).map(([catName, list]) => (
              <div key={catName} className="space-y-3">
                {/* Subcategory title */}
                <h3 className="text-xs font-bold font-display uppercase tracking-widest text-cyan-400 border-l-2 border-cyan-400 pl-3">
                  {catName} ({list.length} Items)
                </h3>

                {/* Subcategory items list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {list.sort((a, b) => a.order - b.order).map(skill => (
                    <div
                      key={skill.id}
                      className="p-3.5 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between gap-3 group relative"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-white">{skill.name}</div>
                        {/* Rating dots */}
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, rIdx) => (
                            <div
                              key={rIdx}
                              className={`w-1.5 h-1.5 rounded-full ${rIdx < skill.proficiency ? 'bg-cyan-400 shadow-[0_0_4px_#22d3ee]' : 'bg-white/10'}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Operations */}
                      <div className="flex gap-1 items-center shrink-0">
                        <button
                          onClick={() => handleOpenEdit(skill)}
                          className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(skill.id)}
                          className="p-1 rounded bg-red-950/10 text-red-400 hover:bg-red-950/30 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 py-8 text-center">No skills listed yet.</p>
          )}
        </div>
      )}

      {/* 2. Create / Edit Form panel */}
      {(viewMode === 'create' || viewMode === 'edit') && (
        <GlassCard glowColor="cyan" className="p-6 border-white/5 bg-space-dark/85 max-w-xl">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-6">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-cyan-400" />
              {viewMode === 'create' ? 'Add Competency Entry' : 'Edit Skill Entry'}
            </h3>
            <button
              onClick={() => setViewMode('list')}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Skill Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Skill Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. XGBoost, Pandas, React Native"
                className="w-full text-xs"
                required
              />
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-gray-400 font-display uppercase tracking-wider">Category Category</label>
                <button
                  type="button"
                  onClick={() => setShowCustomCat(!showCustomCat)}
                  className="text-[9px] font-bold text-cyan-400 hover:text-cyan-300"
                >
                  {showCustomCat ? "Select Existing" : "+ Add Custom Group"}
                </button>
              </div>

              {showCustomCat ? (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g. Cloud Foundations, Cyber Security"
                  className="w-full text-xs"
                  required
                />
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs"
                >
                  {activeCategories.map(cat => (
                    <option key={cat} value={cat} className="bg-space-dark text-white">{cat}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Proficiency slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-400 font-display">
                <span className="flex items-center gap-1"><Sliders className="w-3.5 h-3.5 text-cyan-400" /> Proficiency Level</span>
                <span className="text-cyan-400 font-bold">{proficiency} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={proficiency}
                onChange={(e) => setProficiency(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded bg-white/15"
              />
              <div className="flex justify-between text-[9px] text-gray-600 font-sans">
                <span>1 - Beginner</span>
                <span>3 - Proficient</span>
                <span>5 - Expert / Mastery</span>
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
                <span>{isSaving ? "Saving..." : "Save Entry"}</span>
              </button>
            </div>
          </form>
        </GlassCard>
      )}

    </div>
  );
};

export default SkillsManager;
