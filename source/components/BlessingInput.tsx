import React, { useState } from 'react';
import { PRESET_BLESSINGS } from '../constants';

interface BlessingInputProps {
  onSend: (text: string) => Promise<void>;
}

const BlessingInput: React.FC<BlessingInputProps> = ({ onSend }) => {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSend(text);
      setText('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      alert('发送失败，请重试');
    } finally {
      setIsSending(false);
    }
  };

  const handlePresetClick = (preset: string) => {
    setText(preset);
    // Optional: auto-send on preset click? 
    // Let's just fill it to let user confirm.
  };

  return (
    <div className="w-full max-w-2xl px-4 z-20 mt-8 sm:mt-12 mb-8">
      {/* Input Group */}
      <form onSubmit={handleSubmit} className="relative flex items-center mb-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="写下你的新年祝福 (最多50字)..."
          maxLength={50}
          className="w-full bg-white/10 backdrop-blur-md border border-white/30 rounded-full py-3 px-6 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={isSending || !text.trim()}
          className={`
            absolute right-1 top-1 bottom-1 rounded-full px-6 
            bg-gradient-to-r from-yellow-500 to-red-600 text-white font-bold shadow-lg
            transform transition-all duration-200 
            ${isSending || !text.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95 hover:shadow-yellow-500/50'}
          `}
        >
          {isSending ? '...' : '发送'}
        </button>
      </form>

      {/* Success Toast */}
      {showSuccess && (
         <div className="absolute top-[-40px] left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm shadow-lg animate-bounce">
            🎉 祝福已送达!
         </div>
      )}

      {/* Presets */}
      <div className="flex flex-wrap justify-center gap-2">
        {PRESET_BLESSINGS.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => handlePresetClick(preset)}
            className="text-xs sm:text-sm bg-white/5 hover:bg-white/20 text-gray-200 border border-white/10 rounded-lg px-3 py-1.5 transition-colors"
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BlessingInput;