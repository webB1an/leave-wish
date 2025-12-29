import React from 'react';
import { TimeLeft, CountdownPhase } from '../types';

interface CountdownProps {
  timeLeft: TimeLeft;
  phase: CountdownPhase;
  targetYear: number;
}

const NumberBox: React.FC<{ value: number; label: string; urgent: boolean }> = ({ value, label, urgent }) => {
  const formattedValue = value.toString().padStart(2, '0');
  
  // Interactive click effect
  const [rotation, setRotation] = React.useState(0);
  
  const handleClick = () => {
    setRotation(prev => prev + 360);
    // Simple audio context beep could go here, but avoiding potential autoplay restrictions/complexity for this demo
  };

  return (
    <div className="flex flex-col items-center mx-2 sm:mx-6 z-10">
      <div 
        onClick={handleClick}
        className={`
          transition-all duration-700 ease-out cursor-pointer select-none
          ${urgent ? 'text-yellow-400 animate-urgent' : 'text-white'}
        `}
        style={{ transform: `rotateY(${rotation}deg)` }}
      >
        <span className="font-mono text-5xl sm:text-7xl md:text-9xl font-bold tabular-nums block text-center drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          {formattedValue}
        </span>
      </div>
      <span className="mt-2 text-sm sm:text-lg text-gray-200 font-light tracking-[0.2em] uppercase opacity-80 drop-shadow-md">
        {label}
      </span>
    </div>
  );
};

const Countdown: React.FC<CountdownProps> = ({ timeLeft, phase, targetYear }) => {
  const isUrgent = phase === CountdownPhase.FINAL;

  if (phase === CountdownPhase.CELEBRATION) {
    return (
      <div className="flex flex-col items-center justify-center animate-bounce z-10">
        <h1 className="text-6xl md:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-yellow-400 drop-shadow-lg text-center leading-tight">
          {targetYear}<br/>新年快乐
        </h1>
        <p className="text-white text-xl mt-4 tracking-[0.5em] opacity-80">HAPPY NEW YEAR</p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center items-start z-10 pt-10">
      <NumberBox value={timeLeft.days} label="Days" urgent={false} />
      <span className="text-4xl sm:text-6xl md:text-8xl text-white/50 mt-2 md:mt-4 font-light drop-shadow-md">:</span>
      <NumberBox value={timeLeft.hours} label="Hours" urgent={false} />
      <span className="text-4xl sm:text-6xl md:text-8xl text-white/50 mt-2 md:mt-4 font-light drop-shadow-md">:</span>
      <NumberBox value={timeLeft.minutes} label="Minutes" urgent={isUrgent} />
      <span className="text-4xl sm:text-6xl md:text-8xl text-white/50 mt-2 md:mt-4 font-light drop-shadow-md">:</span>
      <NumberBox value={timeLeft.seconds} label="Seconds" urgent={isUrgent} />
    </div>
  );
};

export default Countdown;