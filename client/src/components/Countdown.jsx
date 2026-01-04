import { useState, useMemo } from 'react';

function NumberBox({ value, label, urgent, isQingming }) {
  const formattedValue = value.toString().padStart(2, '0');
  const [rotation, setRotation] = useState(0);

  const handleClick = () => {
    setRotation(prev => prev + 360);
  };

  const glowIntensity = useMemo(() => {
    if (isQingming) {
      return 'drop-shadow-[0_0_20px_rgba(148,163,184,0.5)]';
    }
    if (urgent) {
      return 'drop-shadow-[0_0_30px_rgba(251,191,36,0.8)]';
    }
    return 'drop-shadow-[0_0_20px_rgba(255,255,255,0.6)]';
  }, [urgent, isQingming]);

  return (
    <div className="flex flex-col items-center mx-1 sm:mx-3 md:mx-6 z-10 group">
      {/* Back panel for better contrast */}
      <div className="relative">
        <div className="absolute -inset-4 bg-black/30 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity" />
        <div
          onClick={handleClick}
          className={`
            relative transition-all duration-700 ease-out cursor-pointer select-none
            ${isQingming ? 'text-slate-300' : urgent ? 'text-yellow-400 animate-urgent' : 'text-white'}
            hover:-translate-y-2
          `}
          style={{
            transform: `rotateY(${rotation}deg)`,
          }}
        >
          <span className={`font-mono font-bold tabular-nums block text-center ${glowIntensity}
            text-4xl sm:text-6xl md:text-8xl lg:text-9xl
            ${isQingming ? 'text-slate-300' : urgent ? 'bg-gradient-to-b from-yellow-400 to-orange-400' : 'text-white'}
            ${urgent && !isQingming ? 'bg-clip-text text-transparent' : ''}`}
          >
            {formattedValue}
          </span>
        </div>
      </div>

      <span className={`mt-2 text-xs sm:text-sm md:text-lg 
        ${isQingming ? 'text-slate-400' : urgent ? 'text-yellow-300' : 'text-gray-200'}
        font-light tracking-[0.2em] sm:tracking-[0.3em] uppercase transition-all duration-300
        group-hover:tracking-[0.4em] group-hover:opacity-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`}
      >
        {urgent && !isQingming && <span className="inline-block mr-2 text-yellow-400">✦</span>}
        {label}
        {urgent && !isQingming && <span className="inline-block ml-2 text-yellow-400">✦</span>}
      </span>
    </div>
  );
}

function Separator({ urgent, isQingming }) {
  return (
    <span className={`text-2xl sm:text-4xl md:text-6xl lg:text-8xl mt-1 md:mt-2 font-light
      drop-shadow-[0_0_10px_rgba(0,0,0,0.4)] transition-all duration-300
      ${isQingming ? 'text-slate-500/60' : urgent ? 'text-yellow-400/70 animate-pulse' : 'text-white/40 hover:text-white/60'}`}>
      :
    </span>
  );
}

export function Countdown({ timeLeft, holiday, isQingming = false }) {
  const isUrgent = timeLeft.phase === 'lastTenSeconds';

  // 节假日期间显示庆祝界面
  if (timeLeft.isHoliday) {
    return (
      <div className="relative flex flex-col items-center justify-center z-10">
        {/* 背景遮罩层 - 提高文字可读性 */}
        <div className={`absolute -inset-8 sm:-inset-12 md:-inset-16 rounded-3xl backdrop-blur-[1px]
          ${isQingming ? 'bg-slate-900/40' : 'bg-black/25'}`} />

        {/* 节日 Emoji */}
        <div className="relative text-6xl sm:text-7xl md:text-8xl mb-4 animate-bounce">
          {holiday?.emoji || '🎉'}
        </div>

        {/* 节日名称 */}
        <h1 className={`relative font-display text-transparent bg-clip-text text-center leading-tight
          text-5xl sm:text-7xl md:text-9xl font-bold mb-4 px-2
          drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]
          ${isQingming
            ? 'bg-gradient-to-br from-slate-300 via-gray-400 to-slate-500'
            : 'bg-gradient-to-br from-yellow-400 via-rose-400 to-emerald-400'}`}>
          {holiday?.name || '节日快乐'}
        </h1>

        {/* 祝福语 */}
        <h2 className={`relative font-display text-transparent bg-clip-text text-center
          text-4xl sm:text-6xl md:text-8xl font-bold -mt-2 mb-6 px-4
          drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]
          ${isQingming
            ? 'bg-gradient-to-r from-slate-400 to-gray-500'
            : 'bg-gradient-to-r from-yellow-400 to-orange-300'}`}>
          {holiday?.greeting || '节日快乐'}
        </h2>

        {/* 分隔线 */}
        <div className={`relative w-24 h-1 rounded-full mb-6 shadow-lg
          ${isQingming
            ? 'bg-gradient-to-r from-slate-400 to-gray-500'
            : 'bg-gradient-to-r from-yellow-400 to-rose-400'}`} />

        {/* 英文祝福 */}
        <p className={`relative text-lg sm:text-xl font-light tracking-[0.4em] sm:tracking-[0.6em] uppercase
          drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]
          ${isQingming ? 'text-slate-400' : 'text-white'}`}>
          {holiday?.greetingEn || 'HAPPY HOLIDAY'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center z-10">
      {/* 节日名称标题 */}
      <div className={`text-center mb-4 sm:mb-6 ${isQingming ? 'text-slate-400' : 'text-white/80'}`}>
        <span className="text-2xl sm:text-3xl md:text-4xl mr-2">{holiday?.emoji || '🎉'}</span>
        <span className="text-lg sm:text-xl md:text-2xl font-light tracking-wider">
          距离{holiday?.name || '节日'}还有
        </span>
      </div>

      {/* 倒计时数字 */}
      <div className="flex flex-nowrap justify-center items-start pt-4 sm:pt-10 px-2">
        <NumberBox value={timeLeft.days} label="Days" urgent={false} isQingming={isQingming} />
        <Separator urgent={false} isQingming={isQingming} />
        <NumberBox value={timeLeft.hours} label="Hours" urgent={false} isQingming={isQingming} />
        <Separator urgent={false} isQingming={isQingming} />
        <NumberBox value={timeLeft.minutes} label="Min" urgent={isUrgent} isQingming={isQingming} />
        <Separator urgent={isUrgent} isQingming={isQingming} />
        <NumberBox value={timeLeft.seconds} label="Sec" urgent={isUrgent} isQingming={isQingming} />
      </div>
    </div>
  );
}
