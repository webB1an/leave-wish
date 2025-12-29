import { useState, useMemo } from 'react';
import { TARGET_YEAR } from '../constants';

function NumberBox({ value, label, urgent }) {
  const formattedValue = value.toString().padStart(2, '0');
  const [rotation, setRotation] = useState(0);

  const handleClick = () => {
    setRotation(prev => prev + 360);
  };

  const glowIntensity = useMemo(() => {
    if (urgent) {
      return 'drop-shadow-[0_0_30px_rgba(251,191,36,0.8)]';
    }
    return 'drop-shadow-[0_0_20px_rgba(255,255,255,0.6)]';
  }, [urgent]);

  return (
    <div className="flex flex-col items-center mx-1 sm:mx-3 md:mx-6 z-10 group">
      {/* Back panel for better contrast */}
      <div className="relative">
        <div className="absolute -inset-4 bg-black/30 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity" />
        <div
          onClick={handleClick}
          className={`
            relative transition-all duration-700 ease-out cursor-pointer select-none
            ${urgent ? 'text-yellow-400 animate-urgent' : 'text-white'}
            hover:-translate-y-2
          `}
          style={{
            transform: `rotateY(${rotation}deg)`,
          }}
        >
          <span className={`font-mono font-bold tabular-nums block text-center ${glowIntensity}
            text-4xl sm:text-6xl md:text-8xl lg:text-9xl
            ${urgent ? 'bg-gradient-to-b from-yellow-400 to-orange-400' : 'text-white'}
            ${urgent ? 'bg-clip-text text-transparent' : ''}`}
          >
            {formattedValue}
          </span>
        </div>
      </div>

      <span className={`mt-2 text-xs sm:text-sm md:text-lg ${urgent ? 'text-yellow-300' : 'text-gray-200'}
        font-light tracking-[0.2em] sm:tracking-[0.3em] uppercase transition-all duration-300
        group-hover:tracking-[0.4em] group-hover:opacity-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`}
      >
        {urgent && <span className="inline-block mr-2 text-yellow-400">✦</span>}
        {label}
        {urgent && <span className="inline-block ml-2 text-yellow-400">✦</span>}
      </span>
    </div>
  );
}

function Separator({ urgent }) {
  return (
    <span className={`text-2xl sm:text-4xl md:text-6xl lg:text-8xl mt-1 md:mt-2 font-light
      drop-shadow-[0_0_10px_rgba(0,0,0,0.4)] transition-all duration-300
      ${urgent ? 'text-yellow-400/70 animate-pulse' : 'text-white/40 hover:text-white/60'}`}>
      :
    </span>
  );
}

export function Countdown({ timeLeft }) {
  const isUrgent = timeLeft.phase === 'lastTenSeconds';

  if (timeLeft.isNewYear) {
    return (
      <div className="relative flex flex-col items-center justify-center z-10">
        {/* 背景遮罩层 - 提高文字可读性 */}
        <div className="absolute -inset-8 sm:-inset-12 md:-inset-16 bg-black/25 rounded-3xl backdrop-blur-[1px]" />

        <h1 className="relative font-display text-transparent bg-clip-text text-center leading-tight
          bg-gradient-to-br from-yellow-400 via-rose-400 to-emerald-400
          text-5xl sm:text-7xl md:text-9xl font-bold mb-4 px-2
          drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
          {TARGET_YEAR}
        </h1>
        <h2 className="relative font-display text-transparent bg-clip-text text-center
          bg-gradient-to-r from-yellow-400 to-orange-300
          text-4xl sm:text-6xl md:text-8xl font-bold -mt-2 mb-6 px-4
          drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
          新年快乐
        </h2>
        <div className="relative w-24 h-1 bg-gradient-to-r from-yellow-400 to-rose-400 rounded-full mb-6 shadow-lg" />
        <p className="relative text-white text-lg sm:text-xl font-light tracking-[0.4em] sm:tracking-[0.6em] uppercase
          drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          HAPPY NEW YEAR
        </p>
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
