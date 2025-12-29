import { useState, useEffect, useRef } from 'react';

export function BlessingInput({ onSubmit, loading, error, onClearError }) {
  const [text, setText] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const clearErrorRef = useRef(onClearError);
  clearErrorRef.current = onClearError;

  // 当 error 变化时显示错误提示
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
      setTimeout(() => setShowSuccess(false), 2000);
    }
  };



  return (
    <div className="w-full max-w-2xl px-4 z-20 mt-8 sm:mt-12 mb-8 relative">
      {/* Success Toast */}
      {showSuccess && (
        <div className="absolute top-[-40px] left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm shadow-lg animate-bounce">
          🎉 祝福已送达!
        </div>
      )}

      {/* Error Toast - Fixed at top center of page */}
      {showError && error && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg text-sm shadow-lg z-50 max-w-sm text-center">
          ❌ {error}
        </div>
      )}

      {/* Input Group */}
      <form onSubmit={handleSubmit} className="relative flex items-center mb-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="写下你的新年祝福 (最多20字)..."
          maxLength={20}
          className="w-full bg-white/10 backdrop-blur-md border border-white/30 rounded-full py-3 px-6 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className={`
            absolute right-1 top-1 bottom-1 rounded-full px-6 
            bg-gradient-to-r from-yellow-500 to-red-600 text-white font-bold shadow-lg
            transform transition-all duration-200 
            ${loading || !text.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95 hover:shadow-yellow-500/50'}
          `}
        >
          {loading ? '...' : '发送'}
        </button>
      </form>


    </div>
  );
}
