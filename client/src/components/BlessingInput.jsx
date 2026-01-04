import { useState, useEffect, useRef, useMemo } from 'react';

export function BlessingInput({ onSubmit, loading, error, onClearError, holiday }) {
  const [text, setText] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const clearErrorRef = useRef(onClearError);
  clearErrorRef.current = onClearError;

  const charCount = text.trim().length;
  const charColor = charCount > 16 ? 'text-rose-400' : charCount > 12 ? 'text-yellow-400' : 'text-white/60';

  // 根据节日生成 placeholder
  const placeholder = useMemo(() => {
    if (!holiday) return '写下你的祝福...';
    const holidayName = holiday.name || '节日';
    // 清明节特殊措辞
    if (holiday.id === 'qingming') {
      return '写下你的思念与祝愿...';
    }
    return `写下你的${holidayName}祝福...`;
  }, [holiday]);

  useEffect(() => {
    if (error) {
      setShowError(true);
      const timer = setTimeout(() => {
        setShowError(false);
        clearErrorRef.current?.();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!text.trim() || loading) return;

    const success = await onSubmit(text);
    if (success) {
      setText('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
    }
  };

  return (
    <div className="w-full max-w-2xl px-4 z-20 mt-8 sm:mt-12 mb-8 relative">
      {/* Success Toast - Enhanced */}
      {showSuccess && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50">
          <div className="relative bg-gradient-to-r from-emerald-500 to-green-600 text-white px-6 py-2 rounded-full text-sm font-medium shadow-lg animate-bounce overflow-hidden whitespace-nowrap">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            <span className="relative z-10">🎉 祝福已送入星空 ✨</span>
          </div>
          <div className="w-2 h-2 bg-emerald-500 rotate-45 mx-auto -mt-1" />
        </div>
      )}

      {/* Error Toast */}
      {showError && error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-up">
          <div className="relative bg-gradient-to-r from-rose-500 to-red-600 text-white px-6 py-3 rounded-lg text-sm shadow-xl border border-white/10">
            <span className="font-medium">❌ {error}</span>
          </div>
        </div>
      )}

      {/* Enhanced Input Group with better contrast */}
      <form onSubmit={handleSubmit} className={`relative flex items-stretch mb-3 group transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-50 hover:opacity-80'}`}>
        <div className="relative w-full">
          {/* Input back panel for contrast */}
          <div className={`absolute -inset-2 bg-black/40 rounded-full blur-xl transition-opacity ${isFocused ? 'opacity-80' : 'opacity-40'}`} />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            maxLength={20}
            className="relative w-full bg-black/40 hover:bg-black/50 transition-all duration-300 backdrop-blur-lg
              border border-white/15 hover:border-yellow-400/40 focus:border-yellow-400/60
              rounded-full py-4 px-6 text-white placeholder-white/50 focus:placeholder-white/30
              focus:outline-none focus:ring-2 focus:ring-yellow-400/20
              font-light tracking-wide shadow-inner drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
          />

          {/* Character counter - Visibility toggle */}
          <span className={`absolute top-1/2 -translate-y-1/2 right-6 text-xs transition-all duration-200 ${text ? 'opacity-100' : 'opacity-0'} ${charColor} drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]`}>
            {charCount} / 20
          </span>
        </div>

        <button
          type="submit"
          disabled={loading || !text.trim()}
          className={`
            ml-3 w-14 h-14 rounded-full flex items-center justify-center text-white
            flex-none transition-all duration-300 ease-out
            ${text.trim() && !loading
              ? 'bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-amber-500 hover:to-yellow-400 shadow-lg hover:shadow-yellow-400/50 scale-100 opacity-100 rotate-0'
              : 'bg-black/40 opacity-100 cursor-not-allowed border border-white/20'}
            ${text.trim() && !loading ? 'hover:scale-110 active:scale-95 hover:-translate-y-1' : ''}
            group relative overflow-hidden
          `}
          aria-label="发送祝福"
        >
          {/* Shine effect */}
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 opacity-70 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

          <span className="relative z-10">
            {loading ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            )}
          </span>
        </button>
      </form>

      {/* Subtle helper text */}
      <div className={`text-center transition-all duration-300 ${text ? 'opacity-100' : 'opacity-60'} text-white/40 text-xs mt-2 font-light tracking-wider`}>
        {text ? '按下回车或点击发送，让祝福飘向远方 ✨' : '每一句话，都将成为他人的星光'}
      </div>
    </div>
  );
}
