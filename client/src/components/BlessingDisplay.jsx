export function BlessingDisplay({ blessings, onBlessingClick }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {blessings.map((blessing) => (
        <div
          key={blessing.displayId || `${blessing._id}-${blessing.timestamp}`}
          className={`absolute animate-float-blessing select-none pointer-events-auto cursor-pointer hover:scale-125 transition-transform ${blessing.sizeClass || 'text-xl'}`}
          style={{
            left: `${blessing.x}%`,
            top: `${blessing.y}%`,
            color: blessing.color,
            textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 16px rgba(0,0,0,0.6)',
            whiteSpace: 'nowrap',
            fontWeight: 500,
          }}
          onClick={(e) => {
            // Visual feedback on click
            const target = e.currentTarget;
            target.style.opacity = '0';
            target.style.transform = 'scale(2)';
            setTimeout(() => {
              target.style.display = 'none';
            }, 200);
            onBlessingClick?.(blessing);
          }}
        >
          {blessing.text}
        </div>
      ))}
    </div>
  );
}
