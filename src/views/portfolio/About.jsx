import { useDb } from '../../context/DbContext';
import GlassCard from '../../components/GlassCard';
import { GraduationCap, Award, Calendar, BookOpen, Layers } from 'lucide-react';

export const About = () => {
  const { profile, education } = useDb();

  return (
    <section id="about" className="scroll-mt-24 space-y-16">
      {/* Section Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white tracking-wide">
          ABOUT ME
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-violet-500 mx-auto rounded-full" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-display">
          Academic Profile & Objective
        </p>
      </div>

      {/* Grid: Bio Card & Extracurriculars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Card & Bio Details */}
        <GlassCard className="lg:col-span-8 flex flex-col md:flex-row gap-8 items-center md:items-start glow-cyan" glowColor="cyan">
          {/* Circular picture synced from DB */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl p-[2px] bg-gradient-to-tr from-cyan-400 to-violet-500 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-lg">
            {profile?.photo_url ? (
              <img
                src={profile.photo_url}
                alt="Samyuktha"
                className="w-full h-full object-cover rounded-2xl"
              />
            ) : (
              <div className="w-full h-full bg-space-dark rounded-2xl flex items-center justify-center font-heading text-4xl font-bold text-gray-400">
                SD
              </div>
            )}
          </div>

          {/* Bio text detail */}
          <div className="space-y-4 text-center md:text-left">
            <h3 className="font-display font-bold text-2xl text-white">
              Samyuktha Doddapineni
            </h3>
            <p className="text-cyan-400 text-sm font-semibold tracking-wider uppercase font-heading">
              B.Tech CSE (AI & ML) Student
            </p>
            <p className="text-gray-400 text-sm leading-relaxed font-sans">
              {profile?.bio || "B.Tech CSE (AI & ML) student at JNTU Hyderabad with a passion for software development and artificial intelligence. Active core team member of the Data Science Club, experienced in building scalable ML models and real-time platforms."}
            </p>

            {/* Core Stats highlights badge */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
              <div className="bg-white/5 border border-white/5 px-3.5 py-1.5 rounded-xl flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-white">JNTU Hyderabad</span>
              </div>
              <div className="bg-white/5 border border-white/5 px-3.5 py-1.5 rounded-xl flex items-center gap-2">
                <Award className="w-4 h-4 text-violet-400" />
                <span className="text-xs text-white">CGPA: 8.98</span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Club Activities Info panel */}
        <GlassCard className="lg:col-span-4 h-full flex flex-col justify-between glow-violet" glowColor="violet">
          <div className="space-y-4">
            <div className="inline-flex p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl text-white">
              Extracurriculars
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-sm font-semibold text-white">Technical Core Team</h4>
                <p className="text-xs text-cyan-400 mt-0.5">Data Science Club — JNTUH</p>
                <p className="text-xs text-gray-500 mt-1 leading-normal">
                  Organizing ML bootcamps, technical workshops, and competitive hackathons across the university campus.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4 text-center">
            <span className="text-[11px] font-display text-gray-500 uppercase tracking-widest block">
              Passionate • Adaptive • Collaborative
            </span>
          </div>
        </GlassCard>
      </div>

      {/* 3D Vertical Timeline Component */}
      <div className="space-y-8">
        <div className="text-center">
          <h3 className="font-display font-bold text-xl text-white uppercase tracking-wider">
            Education Timeline
          </h3>
          <p className="text-xs text-gray-500 mt-1">My academic journey and qualifications</p>
        </div>

        {/* Timeline Path container */}
        <div className="relative max-w-3xl mx-auto px-4 md:px-0">
          {/* Vertical central glowing line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-cyan-500 via-violet-500 to-transparent transform md:-translate-x-1/2 z-0" />

          {/* Education items mapping */}
          <div className="space-y-12">
            {education.map((edu, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={edu.id || idx}
                  className={`
                    relative flex flex-col md:flex-row items-start
                    ${isEven ? 'md:justify-start' : 'md:justify-end'}
                  `}
                >
                  {/* Timeline Glowing Dot */}
                  <div className="absolute left-6 md:left-1/2 w-4 h-4 rounded-full bg-space-black border-2 border-cyan-400 shadow-[0_0_10px_#22d3ee] transform -translate-x-[7px] md:-translate-x-2 z-10 animate-pulse" />

                  {/* Timeline Card */}
                  <div
                    className={`
                      w-full md:w-[45%] ml-12 md:ml-0
                      ${isEven ? 'md:mr-auto' : 'md:ml-auto'}
                    `}
                  >
                    <GlassCard
                      glowColor={isEven ? 'cyan' : 'violet'}
                      className="p-5 hover:scale-[1.02] transition-transform duration-300 relative border-white/5 bg-space-dark/85"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2 border-b border-white/5 pb-2">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-cyan-400" />
                          <h4 className="font-display font-bold text-base text-white">
                            {edu.degree}
                          </h4>
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-semibold bg-white/5 border border-white/10 text-gray-400 px-2 py-0.5 rounded-full">
                          <Calendar className="w-3 h-3 text-violet-400" />
                          {edu.year}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-sm text-gray-300 font-semibold">{edu.institution}</p>
                        <div className="inline-block mt-1.5 px-2.5 py-1 rounded bg-gradient-to-r from-cyan-950/80 to-violet-950/80 border border-cyan-500/20 text-cyan-400 text-xs font-heading font-bold">
                          Score / Result: {edu.score}
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
