import { useState, useMemo, useCallback, useEffect } from 'react';
import { useCountdown, useBlessings } from './hooks';
import { BACKGROUND_GRADIENTS } from './constants';
import {
  Countdown,
  ParticleCanvas,
  BlessingInput,
  BlessingDisplay,
} from './components';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

// 清明节特殊背景渐变
const QINGMING_GRADIENTS = {
  normal: 'from-slate-800 via-gray-800 to-slate-900',
  day10: 'from-slate-800 via-gray-800 to-slate-900',
  day9: 'from-slate-800 via-gray-800 to-slate-900',
  day8: 'from-slate-800 via-gray-800 to-slate-900',
  day7: 'from-slate-800 via-gray-800 to-slate-900',
  day6: 'from-slate-800 via-gray-800 to-slate-900',
  day5: 'from-slate-800 via-gray-700 to-slate-900',
  day4: 'from-slate-800 via-gray-700 to-slate-900',
  day3: 'from-slate-700 via-gray-700 to-slate-800',
  day2: 'from-slate-700 via-gray-600 to-slate-800',
  day1: 'from-slate-700 via-gray-600 to-slate-800',
  lastHour: 'from-slate-700 via-gray-600 to-slate-800',
  lastMinute: 'from-slate-600 via-gray-600 to-slate-700',
  lastTenSeconds: 'from-slate-600 via-gray-500 to-slate-700',
  celebration: 'from-slate-600 via-gray-500 to-slate-700',
};

function App() {
  const [debugTargetDate, setDebugTargetDate] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { holiday, isQingming, ...timeLeft } = useCountdown(debugTargetDate);
  const { blessings, loading, error, submitBlessing, clearError } = useBlessings(timeLeft.phase);

  // Page mount animation trigger
  useEffect(() => {
    setTimeout(() => setIsMounted(true), 100);
  }, []);

  // Page view tracking
  useEffect(() => {
    fetch(`${API_URL}/api/stats/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch((err) => {
      console.error('Failed to record page view:', err);
    });
  }, []);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setShowHelp(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Background gradient based on phase and holiday
  const bgGradient = useMemo(() => {
    const gradients = isQingming ? QINGMING_GRADIENTS : BACKGROUND_GRADIENTS;
    return gradients[timeLeft.phase] || gradients.normal;
  }, [timeLeft.phase, isQingming]);

  const handleBlessingClick = useCallback((blessing) => {
    console.log('Blessing clicked:', blessing.text);
  }, []);

  const handleDebugJump = useCallback(() => {
    setDebugTargetDate(new Date(Date.now() + 11000));
  }, []);

  return (
    <div className={`relative min-h-dvh w-full flex flex-col items-center overflow-hidden bg-gradient-to-b ${bgGradient} ${isMounted ? 'bg-grainy' : ''} transition-all duration-[3000ms] ease-in-out ${timeLeft.phase === 'lastTenSeconds' && !isQingming ? 'animate-bg-shimmer' : ''}`}>


      {/* Ambient background layers - Reduced opacity for better text readability */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className={`absolute inset-0 animate-breathe ${timeLeft.phase === 'lastTenSeconds' ? 'opacity-30' : 'opacity-15'} bg-[radial-gradient(circle_at_30%_70%,transparent_40%,rgba(251,191,36,0.06)_70%)]`} style={{ animationDelay: '0s' }} />
        <div className={`absolute inset-0 animate-breathe ${timeLeft.phase === 'celebration' ? 'opacity-25' : 'opacity-10'} bg-[radial-gradient(circle_at_70%_30%,transparent_35%,rgba(34,197,94,0.04)_80%)]`} style={{ animationDelay: '-3s' }} />
        <div className={`absolute inset-0 animate-breathe ${timeLeft.phase === 'lastTenSeconds' || timeLeft.phase === 'lastMinute' ? 'opacity-20' : 'opacity-08'} bg-[radial-gradient(circle_at_50%_20%,transparent_45%,rgba(251,113,133,0.03)_75%)]`} style={{ animationDelay: '-6s' }} />
      </div>

      {/* Phase transition overlay - Dramatic color shifts */}
      {timeLeft.phase === 'lastTenSeconds' && (
        <div className="pointer-events-none absolute inset-0 z-5 bg-gradient-to-t from-red-900/40 via-transparent to-transparent animate-pulse" />
      )}
      {timeLeft.phase === 'celebration' && (
        <div className="pointer-events-none absolute inset-0 z-5 bg-gradient-to-br from-yellow-500/20 via-rose-500/15 to-transparent" />
      )}

      {/* Countdown progress bar - Shows time progression */}
      {(timeLeft.phase === 'lastTenSeconds' || timeLeft.phase === 'lastMinute' || timeLeft.phase === 'lastHour') && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-50 h-2 bg-black/30">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${timeLeft.phase === 'lastTenSeconds' ? 'bg-gradient-to-r from-red-500 to-yellow-400' :
              timeLeft.phase === 'lastMinute' ? 'bg-gradient-to-r from-orange-500 to-red-500' :
                'bg-gradient-to-r from-purple-500 to-orange-500'
              }`}
            style={{
              width: timeLeft.phase === 'lastTenSeconds' ? `${(10 - timeLeft.seconds) * 10}%` :
                timeLeft.phase === 'lastMinute' ? `${(60 - timeLeft.seconds) * 1.67}%` :
                  `${(60 - timeLeft.minutes) * 1.67}%`
            }}
          />
        </div>
      )}

      {/* Particle Background (Fireworks) */}
      <ParticleCanvas phase={timeLeft.phase} holiday={holiday} />

      {/* Floating Blessings */}
      <BlessingDisplay
        blessings={blessings}
        onBlessingClick={handleBlessingClick}
      />

      {/* Enhanced Header with better contrast */}
      <header className={`z-10 mt-8 sm:mt-12 text-center transition-all duration-700 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8'}`}>
        <div className="relative inline-block">
          <div className="absolute -inset-6 bg-black/40 rounded-3xl blur-2xl opacity-60" />
          <div className="flex items-center justify-center gap-4 relative">
            <span className="hidden md:block w-24 h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-70 animate-sparkle" style={{ animationDelay: '0.5s' }} />
            <h2 className="text-white text-lg sm:text-xl font-display font-medium tracking-[0.3em] uppercase relative drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
              留句祝福
              <span className="absolute inset-0 -z-10 text-yellow-400 opacity-30 blur-md animate-breathe" style={{ filter: 'blur(8px)' }}>留句祝福</span>
            </h2>
            <span className="hidden md:block w-24 h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-70 animate-sparkle" style={{ animationDelay: '1s' }} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col items-center justify-center relative">
        <div className={`relative z-20 transition-all duration-700 ${isMounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
          <Countdown timeLeft={timeLeft} holiday={holiday} isQingming={isQingming} />
        </div>
      </main>

      {/* Footer / Input Area */}
      <footer className={`w-full flex justify-center pb-8 z-20 transition-all duration-700 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '200ms' }}>
        <BlessingInput onSubmit={submitBlessing} loading={loading} error={error} onClearError={clearError} holiday={holiday} />
      </footer>

      {/* Debug Button - 仅开发环境显示 */}
      {import.meta.env.DEV && (
        <button
          onClick={handleDebugJump}
          className="fixed bottom-4 right-16 bg-black/20 hover:bg-black/50 text-white/30 hover:text-white px-3 py-1 rounded-full text-xs transition-all z-50 border border-white/10 backdrop-blur-sm"
        >
          Debug: Jump to -10s
        </button>
      )}

      {/* Help Button */}
      <button
        onClick={() => setShowHelp(true)}
        className={`fixed bottom-4 right-4 w-10 h-10 bg-black/40 hover:bg-black/60 text-white/80 hover:text-white rounded-full flex items-center justify-center transition-all z-50 border border-white/20 backdrop-blur-sm hover:scale-110 ${isMounted ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className="text-lg font-light">?</span>
      </button>

      {/* Enhanced Help Modal */}
      {showHelp && (
        <>
          <div className="fixed inset-0 z-[100] bg-gradient-to-t from-black/70 via-black/50 to-black/70 backdrop-blur-2xl" onClick={() => setShowHelp(false)} />
          <div
            className="fixed inset-0 z-[101] flex items-center justify-center p-4"
            onClick={() => setShowHelp(false)}
          >
            <div
              className="relative max-w-md mx-4 text-center rounded-3xl gradient-border p-10 bg-gradient-to-b from-slate-900/95 to-slate-800/95 border border-yellow-400/30 shadow-2xl animate-text-reveal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-slate-900 text-2xl">✨</span>
              </div>
              <h3 className="font-display text-2xl text-yellow-400 mb-6 mt-4">传递温柔</h3>
              <p className="text-white/90 text-base leading-relaxed mb-8">
                我们都需要一些温柔，<br />
                写下你的新年祝福，<br />
                让某个人悄悄感受到。
              </p>
              <button
                onClick={() => setShowHelp(false)}
                className="group relative px-8 py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-slate-900 rounded-full font-medium font-display tracking-wide transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="relative z-10">我知道了 ✨</span>
                <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-rose-400 to-red-500 blur-md"></span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
