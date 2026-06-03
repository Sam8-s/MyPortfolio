
export const GlassCard = ({
  children,
  className = '',
  glowColor = 'none', // 'cyan', 'violet', or 'none'
  hoverLift = false,
  onClick,
  id
}) => {
  const getGlowStyles = () => {
    if (glowColor === 'cyan') return 'glow-cyan border-cyan-500/20 hover:border-cyan-400/40';
    if (glowColor === 'violet') return 'glow-violet border-violet-500/20 hover:border-violet-400/40';
    return '';
  };

  const getLiftStyles = () => {
    return hoverLift 
      ? 'hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] hover:bg-white/[0.05]'
      : '';
  };

  return (
    <div
      id={id}
      onClick={onClick}
      className={`
        glass-panel rounded-2xl p-6 transition-all duration-300 ease-out
        ${getGlowStyles()}
        ${getLiftStyles()}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default GlassCard;
