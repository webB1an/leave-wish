import { useState } from 'react';
import { TARGET_YEAR } from '../constants';

function NumberBox({ value, label, urgent }) {
  const formattedValue = value.toString().padStart(2, '0');
  const [rotation, setRotation] = useState(0);

  const handleClick = () => {
    setRotation(prev => prev + 360);
  };

  return (
    <div className="flex flex-col items-center mx-1 sm:mx-3 md:mx-6 z-10">
      <div
        onClick={handleClick}
        className={`
          transition-all duration-700 ease-out cursor-pointer select-none
          ${urgent ? 'text-yellow-400 animate-urgent' : 'text-white'}
        `}
        style={{ transform: `rotateY(${rotation}deg)` }}
      >
        <span className="font-mono text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-bold tabular-nums block text-center drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          {formattedValue}
        </span>
      </div>
      <span className="mt-1 text-xs sm:text-sm md:text-lg text-gray-200 font-light tracking-[0.1em] sm:tracking-[0.2em] uppercase opacity-80 drop-shadow-md">
        {label}
      </span>
    </div>
  );
}

function Separator({ urgent }) {
  return (
    <span className={`text-2xl sm:text-4xl md:text-6xl lg:text-8xl mt-1 md:mt-2 font-light drop-shadow-md ${urgent ? 'text-yellow-400/50' : 'text-white/50'}`}>
      :
    </span>
  );
}

export function Countdown({ timeLeft }) {
  const isUrgent = timeLeft.phase === 'lastTenSeconds';

  if (timeLeft.isNewYear) {
    return (
      <div className="flex flex-col items-center justify-center animate-celebration z-10">
        <h1 className="text-5xl sm:text-6xl md:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-yellow-400 drop-shadow-lg text-center leading-tight">
          {TARGET_YEAR}<br />新年快乐
        </h1>
        <p className="text-white text-lg sm:text-xl mt-4 tracking-[0.3em] sm:tracking-[0.5em] opacity-80">HAPPY NEW YEAR</p>
      </div>
    );
  }

  return (
    <div className="flex flex-nowrap justify-center items-start z-10 pt-4 sm:pt-10 px-2">
      <NumberBox value={timeLeft.days} label="Days" urgent={false} />
      <Separator urgent={false} />
      <NumberBox value={timeLeft.hours} label="Hours" urgent={false} />
      <Separator urgent={false} />
      <NumberBox value={timeLeft.minutes} label="Min" urgent={isUrgent} />
      <Separator urgent={isUrgent} />
      <NumberBox value={timeLeft.seconds} label="Sec" urgent={isUrgent} />
    </div>
  );
}

