import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { Code, Layout, BrainCircuit, Database, Cpu, HeartHandshake } from 'lucide-react';

export const Skills = () => {
  const { skills } = useDb();

  // Group skills by category
  const categories = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {});

  // Associate icons with common categories
  const getCategoryIcon = (category) => {
    const catLower = category.toLowerCase();
    if (catLower.includes('lang') || catLower.includes('prog')) return <Code className="w-5 h-5 text-cyan-400" />;
    if (catLower.includes('web') || catLower.includes('dev')) return <Layout className="w-5 h-5 text-violet-400" />;
    if (catLower.includes('ai') || catLower.includes('data &') || catLower.includes('intelligence')) return <BrainCircuit className="w-5 h-5 text-cyan-400" />;
    if (catLower.includes('eng') || catLower.includes('sql') || catLower.includes('dbms')) return <Database className="w-5 h-5 text-violet-400" />;
    if (catLower.includes('tool') || catLower.includes('api')) return <Cpu className="w-5 h-5 text-cyan-400" />;
    return <HeartHandshake className="w-5 h-5 text-violet-400" />;
  };

  return (
    <section id="skills" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          SKILLS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          My Technical Expertise & Capabilities
        </p>
      </div>

      {/* Grid Categorized Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Object.entries(categories).length > 0 ? (
          Object.entries(categories).map(([categoryName, skillList], index) => {
            const activeGlow = index % 2 === 0 ? 'cyan' : 'violet';
            
            return (
              <GlassCard
                key={categoryName}
                glowColor={activeGlow}
                className="flex flex-col justify-between h-full border-white/5 bg-space-dark/80 hover:scale-[1.02] transition-transform duration-300"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center gap-3 border-b border-white/5 pb-3 mb-4">
                    <div className={`p-2 rounded-xl ${index % 2 === 0 ? 'bg-cyan-500/10' : 'bg-violet-500/10'}`}>
                      {getCategoryIcon(categoryName)}
                    </div>
                    <h3 className="font-display font-bold text-base text-white tracking-wide uppercase">
                      {categoryName}
                    </h3>
                  </div>

                  {/* Skills List inside this Category */}
                  <div className="space-y-4">
                    {skillList.sort((a, b) => a.order - b.order).map((skill) => {
                      // Normalize proficiency (usually 1-5, convert to percentage)
                      const profPercentage = (skill.proficiency / 5) * 100;
                      
                      return (
                        <div key={skill.id} className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-gray-300">{skill.name}</span>
                            <span className={index % 2 === 0 ? 'text-cyan-400' : 'text-violet-400'}>
                              {skill.proficiency}/5
                            </span>
                          </div>

                          {/* Beautiful neon progress bar */}
                          <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden border border-white/5 relative">
                            <div
                              style={{ width: `${profPercentage}%` }}
                              className={`
                                h-full rounded-full transition-all duration-1000 ease-out relative
                                ${index % 2 === 0 
                                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_8px_#22d3ee]' 
                                  : 'bg-gradient-to-r from-violet-600 to-violet-400 shadow-[0_0_8px_#a78bfa]'}
                              `}
                            >
                              {/* Pulsing neon bulb at the tip */}
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 border-t border-white/5 pt-3 flex justify-between items-center text-[10px] text-gray-500 font-sans">
                  <span>Category {index + 1}</span>
                  <span>{skillList.length} Items</span>
                </div>
              </GlassCard>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 font-display">No skills available. Seed them inside your admin panel.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Skills;
