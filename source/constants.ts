const now = new Date();
const currentYear = now.getFullYear();
// If today is Jan 1st, we stay on the current year to ensure the celebration phase is shown.
// Otherwise, we target the next year.
const isJan1 = now.getMonth() === 0 && now.getDate() === 1;

export const TARGET_YEAR = isJan1 ? currentYear : currentYear + 1;
export const TARGET_DATE = new Date(TARGET_YEAR, 0, 1, 0, 0, 0); // Month is 0-indexed.

export const PRESET_BLESSINGS = [
  "新年快乐，万事如意! 🧧",
  `${TARGET_YEAR}, 一起向未来! 🚀`,
  "祝你心想事成, 步步高升! 🌟",
  "新的一年, 平安喜乐! 🍎",
  "愿所有美好如期而至! ✨",
  "新年新气象, 龙马精神! 🐉",
  "幸福安康, 阖家欢乐! 👨‍👩‍👧‍👦",
  "乘风破浪, 未来可期! 🌊"
];

export const COLORS = {
  GOLD: '#FFD700',
  ORANGE: '#FFA500',
  RED: '#FF4500',
  WHITE: '#FFFFFF',
  CYAN: '#00FFFF',
  PURPLE: '#E0B0FF'
};

export const BACKGROUND_GRADIENTS = {
  NORMAL: 'from-slate-900 via-indigo-950 to-slate-900', // Deep Blue/Purple
  WARMUP: 'from-slate-900 via-purple-900 to-indigo-900', // Adding warmth
  EXCITED: 'from-indigo-900 via-red-900 to-slate-900', // Warmer
  FINAL: 'from-red-900 via-orange-900 to-slate-900', // Gold/Red intense
  CELEBRATION: 'from-red-600 via-yellow-600 to-red-900' // Festive
};