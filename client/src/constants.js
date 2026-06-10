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
  // 默认和每日阶段 - 使用更暗的黑色基调确保文字清晰
  normal: 'from-black via-slate-950 to-slate-900',
  day10: 'from-black via-slate-950 to-slate-900',
  day9: 'from-black via-slate-900 to-slate-900',
  day8: 'from-black via-indigo-950 to-slate-900',
  day7: 'from-black via-indigo-900 to-slate-900',
  day6: 'from-black via-violet-950 to-slate-900',
  day5: 'from-black via-violet-900 to-slate-900',
  day4: 'from-black via-purple-950 to-slate-900',
  day3: 'from-black via-purple-900 to-slate-900',
  day2: 'from-black via-fuchsia-950 to-slate-900',
  day1: 'from-black via-fuchsia-900 to-slate-900',
  // 最后时刻阶段 - 更强烈的颜色变化
  lastHour: 'from-slate-950 via-purple-900 to-indigo-900',
  lastMinute: 'from-slate-900 via-red-900 to-indigo-950',
  lastTenSeconds: 'from-red-800 via-orange-700 to-rose-900',
  celebration: 'from-red-900 via-orange-800 to-rose-900'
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

// Star colors for ambient background (日常浮动星星)
export const STAR_COLORS = [
  '#FFFFFF', // White
  '#FFE4B5', // Moccasin (warm white)
  '#E6E6FA', // Lavender (cool white)
  '#FFFACD', // LemonChiffon (soft yellow)
  '#B0E0E6', // PowderBlue
  '#DDA0DD', // Plum (soft purple)
];

// Meteor colors (流星)
export const METEOR_COLORS = [
  '#FFFFFF', // White core
  '#87CEEB', // SkyBlue
  '#FFD700', // Gold
  '#E0FFFF', // LightCyan
];
