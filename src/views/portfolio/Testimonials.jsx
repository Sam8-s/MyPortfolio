import { useRef } from 'react';
import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { MessageSquare, Quote, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export const Testimonials = () => {
  const { testimonials } = useDb();
  const scrollRef = useRef(null);

  // Filter visible testimonials
  const visibleTestimonials = testimonials.filter(t => t.visible !== false);

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const scrollAmount = clientWidth * 0.8;
    
    scrollRef.current.scrollTo({
      left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <section id="testimonials" className="scroll-mt-24 space-y-12">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          TESTIMONIALS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          Feedback & Recommendations
        </p>
      </div>

      <div className="max-w-4xl mx-auto relative px-2">
        {visibleTestimonials.length > 0 ? (
          // Testimonials Carousel layout
          <div className="space-y-6">
            <div
              ref={scrollRef}
              className="overflow-x-auto flex gap-6 py-4 no-scrollbar scroll-smooth snap-x snap-mandatory"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {visibleTestimonials.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={item.id || index}
                    className="flex-shrink-0 w-full snap-center"
                  >
                    <GlassCard
                      glowColor={isEven ? 'cyan' : 'violet'}
                      className="p-8 md:p-12 border-white/5 bg-space-dark/85 relative min-h-[260px] flex flex-col justify-between overflow-hidden"
                    >
                      {/* Enormous Watermark Quote Mark */}
                      <Quote className={`absolute right-4 top-4 w-32 h-32 opacity-[0.03] ${isEven ? 'text-cyan-400' : 'text-violet-400'} pointer-events-none`} />

                      {/* Main Quote Text */}
                      <div className="space-y-6 relative z-10">
                        <Quote className={`w-8 h-8 ${isEven ? 'text-cyan-400' : 'text-violet-400'} opacity-80`} />
                        <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed italic font-sans pl-2">
                          "{item.text}"
                        </p>
                      </div>

                      {/* Author Details row */}
                      <div className="flex items-center gap-4 mt-8 pt-6 border-t border-white/5 relative z-10">
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-12 h-12 rounded-full object-cover border border-white/10"
                          />
                        ) : (
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-heading text-sm font-bold bg-white/5 border border-white/10 text-gray-400`}>
                            {item.name.charAt(0)}
                          </div>
                        )}
                        <div className="text-left space-y-0.5">
                          <h4 className="font-display font-bold text-sm text-white">{item.name}</h4>
                          <p className="text-xs text-gray-500 font-sans">
                            {item.role} {item.company ? `@ ${item.company}` : ''}
                          </p>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                );
              })}
            </div>

            {/* Carousel navigation chevrons */}
            {visibleTestimonials.length > 1 && (
              <div className="flex justify-center items-center gap-4 mt-4">
                <button
                  onClick={() => handleScroll('left')}
                  className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition"
                  aria-label="Previous Testimonial"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[10px] text-gray-500 font-display">
                  Swipe or click arrows to browse ({visibleTestimonials.length} reviews)
                </span>
                <button
                  onClick={() => handleScroll('right')}
                  className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition"
                  aria-label="Next Testimonial"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          // Stylized Default Placeholder Card if testimonials is empty
          <GlassCard glowColor="violet" className="p-8 md:p-12 border-white/5 bg-space-dark/80 relative text-center flex flex-col items-center justify-center max-w-2xl mx-auto py-16">
            <div className="w-16 h-16 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 animate-pulse">
              <MessageSquare className="w-7 h-7" />
            </div>
            
            <Quote className="absolute right-6 top-6 w-24 h-24 text-violet-500/5 pointer-events-none" />
            
            <h3 className="font-display font-bold text-xl text-white mb-2 tracking-wide">
              Recommendations
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed font-sans max-w-md italic">
              "Testimonials coming soon — check back after I've worked with some amazing teams!"
            </p>

            <div className="flex items-center gap-1 text-[10px] text-gray-600 mt-8 font-display uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
              <span>Future Collaborators</span>
            </div>
          </GlassCard>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
