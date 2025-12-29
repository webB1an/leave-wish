// 动态计算目标年份
const now = new Date();
const currentYear = now.getFullYear();
const isJan1 = now.getMonth() === 0 && now.getDate() === 1;

export const TARGET_YEAR = isJan1 ? currentYear : currentYear + 1;
export const TARGET_DATE = new Date(TARGET_YEAR, 0, 1, 0, 0, 0);

export const PRESET_BLESSINGS = [
  `新年快乐，万事如意! 🧧`,
  `${TARGET_YEAR}, 一起向未来! 🚀`,
  `祝你心想事成, 步步高升! 🌟`,
  `新的一年, 平安喜乐! 🍎`,
  `愿所有美好如期而至! ✨`,
  `新年新气象, 龙马精神! 🐉`,
  `幸福安康, 阖家欢乐! 👨‍👩‍👧‍👦`,
  `乘风破浪, 未来可期! 🌊`
];

export const COLORS = {
  GOLD: '#FFD700',
  ORANGE: '#FFA500',
  RED: '#FF4500',
  WHITE: '#FFFFFF',
  CYAN: '#00FFFF',
  PURPLE: '#E0B0FF'
};

// 背景渐变色配置（从10天开始逐渐变化，使用 Tailwind 类名）
export const BACKGROUND_GRADIENTS = {
  // 默认和每日阶段 - 逐渐从深蓝色向紫红色过渡
  normal: 'from-slate-900 via-indigo-950 to-slate-900',
  day10: 'from-slate-900 via-indigo-950 to-slate-900',
  day9: 'from-slate-900 via-indigo-900 to-slate-900',
  day8: 'from-slate-900 via-violet-950 to-slate-900',
  day7: 'from-slate-900 via-violet-900 to-slate-900',
  day6: 'from-slate-900 via-purple-950 to-slate-900',
  day5: 'from-slate-900 via-purple-900 to-slate-900',
  day4: 'from-slate-900 via-fuchsia-950 to-slate-900',
  day3: 'from-slate-900 via-fuchsia-900 to-slate-900',
  day2: 'from-slate-900 via-pink-950 to-slate-900',
  day1: 'from-slate-900 via-pink-900 to-slate-900',
  // 最后时刻阶段 - 更强烈的颜色变化
  lastHour: 'from-slate-900 via-purple-900 to-indigo-900',
  lastMinute: 'from-indigo-900 via-red-900 to-slate-900',
  lastTenSeconds: 'from-red-900 via-orange-900 to-slate-900',
  celebration: 'from-red-600 via-yellow-600 to-red-900'
};

// Firework colors
export const FIREWORK_COLORS = [
  '#FFD700', // Gold
  '#FF4500', // OrangeRed
  '#FF69B4', // HotPink
  '#00FFFF', // Cyan
  '#ADFF2F', // GreenYellow
  '#FFFFFF', // White
  '#FF1493', // DeepPink
  '#7B68EE', // MediumSlateBlue
];
