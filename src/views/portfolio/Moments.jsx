import { useState } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { Camera, Calendar, Tag, X, Image as ImageIcon, Sparkles } from 'lucide-react';

export const Moments = () => {
  const { moments, categories } = useDb();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxMoment, setLightboxMoment] = useState(null);

  // Filter visible moments
  const visibleMoments = moments.filter(m => m.visible !== false);

  // Filter moments by active category pill
  const filteredMoments = selectedCategory === 'All'
    ? visibleMoments
    : visibleMoments.filter(m => {
        // Match category name or category ID
        const catObj = categories.find(c => c.id === m.category || c.name === m.category);
        return m.category === selectedCategory || (catObj && catObj.name === selectedCategory);
      });

  const getCategoryColor = (catName) => {
    // Return custom gradients depending on category names
    const name = catName.toLowerCase();
    if (name.includes('hack')) return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.15)]';
    if (name.includes('work')) return 'bg-violet-500/10 text-violet-400 border-violet-500/20 shadow-[0_0_8px_rgba(139,92,246,0.15)]';
    if (name.includes('club')) return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.15)]';
    return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
  };

  return (
    <section id="moments" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          MY MOMENTS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          Visual Diary & Highlights
        </p>
      </div>

      {/* Grid Categories Filter Row */}
      {visibleMoments.length > 0 && (
        <div className="flex flex-wrap justify-center items-center gap-2 max-w-2xl mx-auto pb-4">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`
              px-4 py-1.5 rounded-full text-xs font-display uppercase tracking-wider transition-all border
              ${selectedCategory === 'All'
                ? 'bg-gradient-to-r from-cyan-500 to-violet-500 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}
            `}
          >
            All
          </button>
          
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`
                px-4 py-1.5 rounded-full text-xs font-display uppercase tracking-wider transition-all border
                ${selectedCategory === cat.name
                  ? 'bg-gradient-to-r from-cyan-500 to-violet-500 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}
              `}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Masonry Grid Layout Container */}
      <div className="max-w-5xl mx-auto">
        {filteredMoments.length > 0 ? (
          <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
            {filteredMoments.map((moment, index) => {
              // Retrieve active category details
              const catObj = categories.find(c => c.id === moment.category || c.name === moment.category);
              const categoryLabel = catObj ? catObj.name : moment.category;
              const activeGlow = index % 2 === 0 ? 'cyan' : 'violet';

              return (
                <div
                  key={moment.id || index}
                  onClick={() => setLightboxMoment(moment)}
                  className="break-inside-avoid block group cursor-pointer hover:scale-[1.025] transition-transform duration-300"
                >
                  <GlassCard
                    glowColor={activeGlow}
                    className="p-3 border-white/5 bg-space-dark/85 relative overflow-hidden"
                  >
                    {/* Moment Photo with hover scale */}
                    <div className="relative overflow-hidden rounded-xl bg-space-dark">
                      <img
                        src={moment.photo_url}
                        alt={moment.caption}
                        className="w-full h-auto object-cover rounded-xl transition-all duration-500 group-hover:scale-105 group-hover:brightness-105"
                        loading="lazy"
                      />
                      {/* Interactive magnifying zoom lens on card hover */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                        <span className="p-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white">
                          <ImageIcon className="w-5 h-5" />
                        </span>
                      </div>

                      {/* Small floating tag badge */}
                      <span className={`absolute top-2.5 left-2.5 text-[9px] font-bold font-display uppercase tracking-widest px-2 py-0.5 rounded border ${getCategoryColor(categoryLabel)}`}>
                        {categoryLabel}
                      </span>
                    </div>

                    {/* Meta & Caption details below image */}
                    <div className="pt-3.5 px-1 space-y-1.5">
                      <p className="text-gray-300 text-xs font-sans leading-relaxed line-clamp-2">
                        {moment.caption}
                      </p>
                      
                      <div className="flex justify-between items-center text-[10px] text-gray-500 border-t border-white/5 pt-2 mt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-violet-400" />
                          {moment.date || 'Recent'}
                        </span>
                        <span className="text-cyan-400 font-semibold text-[9px] opacity-0 group-hover:opacity-100 transition-opacity font-display">
                          ZOOM IN
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              );
            })}
          </div>
        ) : (
          // Grid Empty Placeholder layout
          <GlassCard glowColor="cyan" className="p-8 md:p-12 border-white/5 bg-space-dark/80 relative text-center flex flex-col items-center justify-center max-w-2xl mx-auto py-16">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6 animate-pulse">
              <Camera className="w-7 h-7" />
            </div>

            <h3 className="font-display font-bold text-xl text-white mb-2 tracking-wide">
              Highlights
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed font-sans max-w-md italic">
              "Moments & highlights coming soon."
            </p>

            <div className="flex items-center gap-1 text-[10px] text-gray-600 mt-8 font-display uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Campus Life & Hackathons</span>
            </div>
          </GlassCard>
        )}
      </div>

      {/* Lightbox full-size Zoom modal overlay */}
      {lightboxMoment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxMoment(null)}
        >
          {/* Close trigger overlay */}
          <button
            onClick={() => setLightboxMoment(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition z-10"
            aria-label="Close Lightbox"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Lightbox glass card details */}
          <div
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden glass-panel glow-cyan border-white/10 flex flex-col md:flex-row gap-6 p-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()} // Stop bubbling
          >
            {/* Left side Image */}
            <div className="flex-1 flex items-center justify-center bg-space-black rounded-xl overflow-hidden min-h-[300px]">
              <img
                src={lightboxMoment.photo_url}
                alt={lightboxMoment.caption}
                className="w-full h-auto max-h-[60vh] object-contain rounded-lg"
              />
            </div>

            {/* Right side Metadata & captions */}
            <div className="w-full md:w-[320px] flex flex-col justify-between p-2">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                  <Tag className="w-4 h-4 text-cyan-400" />
                  <span className={`text-[10px] font-bold font-display uppercase tracking-widest px-2 py-0.5 rounded border ${getCategoryColor(
                    categories.find(c => c.id === lightboxMoment.category || c.name === lightboxMoment.category)?.name || lightboxMoment.category
                  )}`}>
                    {categories.find(c => c.id === lightboxMoment.category || c.name === lightboxMoment.category)?.name || lightboxMoment.category}
                  </span>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 font-display">Caption Context</h4>
                  <p className="text-sm text-gray-200 leading-relaxed font-sans font-medium">
                    {lightboxMoment.caption}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-violet-400" />
                  {lightboxMoment.date || 'Recent Moment'}
                </span>
                <span className="text-[9px] text-gray-500 font-display">
                  EVENT GALLERY
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Moments;
