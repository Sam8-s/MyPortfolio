import { useRef } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { Award, ChevronLeft, ChevronRight, Bookmark, Calendar } from 'lucide-react';

export const Certifications = () => {
  const { certifications } = useDb();
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const scrollAmount = clientWidth * 0.75;
    scrollRef.current.scrollTo({
      left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <section id="certifications" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-5xl mx-auto border-b border-white/5 pb-6">
        <div className="text-center sm:text-left space-y-2">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
            CERTIFICATIONS
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full" />
          <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
            Badges, Achievements & Workshops
          </p>
        </div>

        {/* Scroll Arrows Navigation Buttons */}
        {certifications.length > 3 && (
          <div className="flex gap-3">
            <button
              onClick={() => scroll('left')}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-500/20 text-gray-400 hover:text-white transition"
              aria-label="Scroll Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-violet-500/20 text-gray-400 hover:text-white transition"
              aria-label="Scroll Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Scrolling Row Container */}
      <div className="relative max-w-6xl mx-auto">
        <div
          ref={scrollRef}
          className="overflow-x-auto flex gap-6 py-4 px-2 no-scrollbar scroll-smooth"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {certifications.length > 0 ? (
            certifications.map((cert, index) => {
              const activeGlow = index % 2 === 0 ? 'cyan' : 'violet';
              
              return (
                <div
                  key={cert.id || index}
                  className="flex-shrink-0 w-[290px] sm:w-[330px]"
                >
                  <GlassCard
                    glowColor={activeGlow}
                    className="h-full relative p-6 flex flex-col justify-between overflow-hidden bg-space-dark/80 hover:scale-[1.02] transition-transform border-white/5"
                  >
                    {/* Visual Ribbon/Badge Overlay */}
                    <div className="absolute top-0 right-4 w-8 h-10 bg-gradient-to-b from-cyan-500 to-violet-500 rounded-b-md flex items-center justify-center shadow-lg">
                      <Bookmark className="w-4 h-4 text-white" />
                    </div>

                    <div className="space-y-4">
                      {/* Badge Icon */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${index % 2 === 0 ? 'bg-cyan-500/10 text-cyan-400' : 'bg-violet-500/10 text-violet-400'}`}>
                        <Award className="w-5 h-5" />
                      </div>

                      {/* Certification Title */}
                      <h3 className="font-display font-bold text-base text-white tracking-wide leading-snug line-clamp-2">
                        {cert.title}
                      </h3>

                      {/* Issuing Organization */}
                      <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider font-heading">
                        {cert.organization}
                      </p>
                    </div>

                    {/* Footer Date & Link */}
                    <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-500" />
                        {cert.date}
                      </span>

                      {cert.url && (
                        <a
                          href={cert.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-xs font-bold ${index % 2 === 0 ? 'text-cyan-400 hover:text-cyan-300' : 'text-violet-400 hover:text-violet-300'} transition`}
                        >
                          View Credential →
                        </a>
                      )}
                    </div>
                  </GlassCard>
                </div>
              );
            })
          ) : (
            <div className="w-full text-center py-12 text-gray-500">
              <p>No certifications available.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Certifications;
