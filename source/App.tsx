import React, { useState, useEffect, useMemo } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import Countdown from './components/Countdown';
import BlessingInput from './components/BlessingInput';
import FloatingBlessings from './components/FloatingBlessings';
import { TimeLeft, CountdownPhase, Blessing } from './types';
import { TARGET_DATE, TARGET_YEAR, BACKGROUND_GRADIENTS } from './constants';
import { submitBlessing, subscribeToBlessings } from './services/mockService';

const App: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 });
  const [phase, setPhase] = useState<CountdownPhase>(CountdownPhase.NORMAL);
  const [blessings, setBlessings] = useState<Blessing[]>([]);
  
  // State to control the target date (allows debugging overrides)
  const [targetDate, setTargetDate] = useState<Date>(TARGET_DATE);

  // 1. Countdown Logic
  useEffect(() => {
    const calculateTime = () => {
      // Calculate real diff based on dynamic targetDate state
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 });
        setPhase(CountdownPhase.CELEBRATION);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds, total: diff });

      // Determine Phase
      if (diff < 60 * 1000) { // < 1 min
        setPhase(CountdownPhase.FINAL);
      } else if (diff < 10 * 60 * 1000) { // < 10 min
        setPhase(CountdownPhase.EXCITED);
      } else if (diff < 60 * 60 * 1000) { // < 1 hour
        setPhase(CountdownPhase.WARMUP);
      } else {
        setPhase(CountdownPhase.NORMAL);
      }
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDate]); // Re-run effect if targetDate changes

  // 2. Blessings Subscription
  useEffect(() => {
    // Subscribe to mock socket
    const unsubscribe = subscribeToBlessings((newBlessing) => {
      addBlessingToState(newBlessing);
    });
    return () => unsubscribe();
  }, []);

  const addBlessingToState = (blessing: Blessing) => {
    setBlessings((prev) => {
      const newList = [...prev, blessing];
      // Limit to 20 on screen
      if (newList.length > 20) {
        return newList.slice(newList.length - 20);
      }
      return newList;
    });
  };

  const handleSendBlessing = async (text: string) => {
    const newBlessing = await submitBlessing(text);
    addBlessingToState(newBlessing);
  };

  // Remove blessings after animation duration (10s)
  // We check periodically to cleanup state
  useEffect(() => {
    const cleanupTimer = setInterval(() => {
      const now = Date.now();
      setBlessings(prev => prev.filter(b => now - b.timestamp < 11000)); // 11s (slightly > animation)
    }, 1000);
    return () => clearInterval(cleanupTimer);
  }, []);

  // Debug Handler
  const handleDebugJump = () => {
    // Set target date to 10 seconds from now
    setTargetDate(new Date(Date.now() + 11000));
  };

  // Background Gradient Logic
  const bgGradient = useMemo(() => {
    return BACKGROUND_GRADIENTS[phase] || BACKGROUND_GRADIENTS.NORMAL;
  }, [phase]);

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-gradient-to-b ${bgGradient} transition-colors duration-[2000ms]`}>
      
      {/* Particle Background */}
      <ParticleCanvas phase={phase} />

      {/* Header / Logo */}
      <header className="z-10 mt-8 sm:mt-12 text-center opacity-80">
        <h2 className="text-white text-lg sm:text-xl font-light tracking-[0.2em] uppercase">
          Countdown to {TARGET_YEAR}
        </h2>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col items-center justify-center relative">
        {/* Floating Blessings Layer */}
        <FloatingBlessings blessings={blessings} />
        
        {/* Countdown Centerpiece */}
        <div className="relative z-20">
           <Countdown timeLeft={timeLeft} phase={phase} targetYear={TARGET_YEAR} />
        </div>
      </main>

      {/* Footer / Interaction Area */}
      <footer className="w-full flex justify-center pb-8 z-20">
        <BlessingInput onSend={handleSendBlessing} />
      </footer>

      {/* Debug Button */}
      <button 
        onClick={handleDebugJump}
        className="fixed bottom-4 right-4 bg-black/20 hover:bg-black/50 text-white/30 hover:text-white px-2 py-1 rounded text-xs transition-all z-50 border border-white/10"
      >
        Debug: Jump to -10s
      </button>
    </div>
  );
};

export default App;