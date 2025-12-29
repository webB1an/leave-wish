import React from 'react';
import { Blessing } from '../types';

interface FloatingBlessingsProps {
  blessings: Blessing[];
}

const FloatingBlessings: React.FC<FloatingBlessingsProps> = ({ blessings }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {blessings.map((b) => (
        <div
          key={b.id}
          className={`absolute animate-float-blessing select-none pointer-events-auto cursor-pointer hover:scale-125 transition-transform ${b.size}`}
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            color: b.color,
            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            whiteSpace: 'nowrap',
          }}
          onClick={(e) => {
            // Visual feedback on click
            const target = e.currentTarget;
            target.style.opacity = '0';
            target.style.transform = 'scale(2)';
            setTimeout(() => {
                target.style.display = 'none';
            }, 200);
          }}
        >
          {b.text}
        </div>
      ))}
    </div>
  );
};

export default FloatingBlessings;