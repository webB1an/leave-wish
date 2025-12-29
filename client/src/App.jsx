import { useState, useMemo, useCallback, useEffect } from 'react';
import { useCountdown, useBlessings } from './hooks';
import { TARGET_YEAR, BACKGROUND_GRADIENTS } from './constants';
import {
  Countdown,
  ParticleCanvas,
  BlessingInput,
  BlessingDisplay,
} from './components';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

function App() {
  const [debugTargetDate, setDebugTargetDate] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const timeLeft = useCountdown(debugTargetDate);
  // 传递 phase 使祝福显示随倒计时阶段动态变化
  const { blessings, loading, error, submitBlessing, clearError } = useBlessings(timeLeft.phase);

  // 记录页面访问
  useEffect(() => {
    fetch(`${API_URL}/api/stats/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch((err) => {
      console.error('Failed to record page view:', err);
    });
  }, []);

  // Background gradient based on phase
  const bgGradient = useMemo(() => {
    return BACKGROUND_GRADIENTS[timeLeft.phase] || BACKGROUND_GRADIENTS.normal;
  }, [timeLeft.phase]);

  // Handle blessing click
  const handleBlessingClick = useCallback((blessing) => {
    console.log('Blessing clicked:', blessing.text);
  }, []);

  // Debug: Jump to 10 seconds before new year
  const handleDebugJump = useCallback(() => {
    setDebugTargetDate(new Date(Date.now() + 11000));
  }, []);

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-gradient-to-b ${bgGradient} transition-colors duration-[2000ms]`}>

      {/* Particle Background (Fireworks) */}
      <ParticleCanvas phase={timeLeft.phase} />

      {/* Floating Blessings */}
      <BlessingDisplay
        blessings={blessings}
        onBlessingClick={handleBlessingClick}
      />

      {/* Header */}
      <header className="z-10 mt-8 sm:mt-12 text-center opacity-80">
        <h2 className="text-white text-lg sm:text-xl font-light tracking-[0.2em] uppercase">
          留句祝福
        </h2>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col items-center justify-center relative">
        <div className="relative z-20">
          <Countdown timeLeft={timeLeft} />
        </div>
      </main>

      {/* Footer / Input Area */}
      <footer className="w-full flex justify-center pb-8 z-20">
        <BlessingInput onSubmit={submitBlessing} loading={loading} error={error} onClearError={clearError} />
      </footer>

      {/* Debug Button - 仅开发环境显示 */}
      {import.meta.env.DEV && (
        <button
          onClick={handleDebugJump}
          className="fixed bottom-4 right-16 bg-black/20 hover:bg-black/50 text-white/30 hover:text-white px-2 py-1 rounded text-xs transition-all z-50 border border-white/10"
        >
          Debug: Jump to -10s
        </button>
      )}

      {/* Help Button */}
      <button
        onClick={() => setShowHelp(true)}
        className="fixed bottom-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white/60 hover:text-white rounded-full flex items-center justify-center transition-all z-50 border border-white/20 backdrop-blur-sm"
      >
        <span className="text-lg font-light">?</span>
      </button>

      {/* Help Modal */}
      {showHelp && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="bg-gradient-to-b from-indigo-900/90 to-slate-900/90 p-8 rounded-2xl max-w-sm mx-4 text-center border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white/90 text-lg leading-relaxed">
              我们都需要一些温柔，<br />
              留下你的祝福，<br />
              让某个人悄悄感受到。
            </p>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 text-white/80 rounded-full text-sm transition-all border border-white/20"
            >
              我知道了 ✨
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
