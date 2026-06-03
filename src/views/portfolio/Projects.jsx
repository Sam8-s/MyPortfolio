import { useState, useRef } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { ExternalLink, Sparkles, FolderCode } from 'lucide-react';

// Custom inline SVG for GitHub Brand Icon (Lucide deprecated brand icons in modern versions)
const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

// Custom 3D Tilt Card Component
const TiltCard = ({ project, index }) => {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const box = card.getBoundingClientRect();
    
    // Position of cursor relative to card
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    
    // Normalized coordinates (-0.5 to 0.5)
    const normalizedX = (x / box.width) - 0.5;
    const normalizedY = (y / box.height) - 0.5;
    
    // Rotations (max 12deg tilt)
    const rotateX = -normalizedY * 12;
    const rotateY = normalizedX * 12;
    
    setCoords({ x, y });
    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  // Determine glow colors based on project index
  const activeGlow = index % 2 === 0 ? 'cyan' : 'violet';

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${hovered ? 1.025 : 1}, ${hovered ? 1.025 : 1}, 1)`,
        transition: hovered ? 'none' : 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)'
      }}
      className="h-full relative overflow-hidden rounded-2xl"
    >
      <GlassCard
        glowColor={activeGlow}
        className="h-full flex flex-col justify-between p-6 border-white/5 bg-space-dark/80 relative"
      >
        {/* Dynamic spot cursor glow overlay inside the card */}
        {hovered && (
          <div
            className="absolute pointer-events-none rounded-full w-[250px] h-[250px] blur-[60px]"
            style={{
              left: `${coords.x - 125}px`,
              top: `${coords.y - 125}px`,
              background: index % 2 === 0 ? 'rgba(6, 182, 212, 0.08)' : 'rgba(139, 92, 246, 0.08)',
              transition: 'none'
            }}
          />
        )}

        <div className="space-y-4 relative z-10">
          {/* Card Upper Row */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <FolderCode className="w-5 h-5 text-cyan-400" />
              <span className="text-[10px] font-semibold font-display tracking-widest text-gray-500 uppercase">
                PROJECT #{index + 1}
              </span>
            </div>
            {project.featured && (
              <span className="flex items-center gap-1 text-[9px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                <Sparkles className="w-2.5 h-2.5" /> FEATURED
              </span>
            )}
          </div>

          {/* Project Title */}
          <h3 className="font-display font-bold text-xl text-white tracking-wide leading-tight group-hover:text-cyan-400 transition-colors">
            {project.title}
          </h3>

          {/* Description */}
          <p className="text-gray-400 text-xs leading-relaxed font-sans min-h-[50px]">
            {project.description}
          </p>

          {/* Tech Stack tags */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {project.tech_stack && project.tech_stack.map((tech, idx) => (
              <span
                key={idx}
                className="text-[9px] font-semibold bg-white/5 border border-white/10 text-gray-300 px-2 py-0.5 rounded-md hover:bg-white/10 transition"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Link buttons */}
        <div className="flex items-center gap-3 pt-6 border-t border-white/5 mt-6 relative z-10">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-500/20 text-gray-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Repository</span>
            </a>
          )}
          
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-r from-cyan-500/20 to-violet-500/20 hover:from-cyan-500/30 hover:to-violet-500/30 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </a>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export const Projects = () => {
  const { projects } = useDb();

  return (
    <section id="projects" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          PROJECTS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          My Software Portfolio & Works
        </p>
      </div>

      {/* Grid container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {projects.length > 0 ? (
          projects.map((proj, idx) => (
            <TiltCard key={proj.id || idx} project={proj} index={idx} />
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 font-display">No projects found. Add them from the admin panel.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;
