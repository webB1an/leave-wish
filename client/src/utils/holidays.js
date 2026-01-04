/**
 * 中国法定节假日计算工具
 * 使用 lunar-typescript 库的 HolidayUtil 获取官方法定节假日数据
 */
import { HolidayUtil } from 'lunar-typescript';

// 节日配置（用于显示信息）
const HOLIDAY_CONFIG = {
  '元旦节': {
    id: 'new_year',
    name: '元旦',
    englishName: 'New Year',
    emoji: '🎆',
    greeting: '新年快乐',
    greetingEn: 'HAPPY NEW YEAR',
  },
  '春节': {
    id: 'spring_festival',
    name: '春节',
    englishName: 'Spring Festival',
    emoji: '🏮',
    greeting: '新春快乐',
    greetingEn: 'HAPPY SPRING FESTIVAL',
  },
  '清明节': {
    id: 'qingming',
    name: '清明节',
    englishName: 'Qingming Festival',
    emoji: '🕯️',
    greeting: '追思先人',
    greetingEn: 'REMEMBRANCE DAY',
    isSpecial: true,
  },
  '劳动节': {
    id: 'labor_day',
    name: '劳动节',
    englishName: 'Labor Day',
    emoji: '👷',
    greeting: '劳动最光荣',
    greetingEn: 'HAPPY LABOR DAY',
  },
  '端午节': {
    id: 'dragon_boat',
    name: '端午节',
    englishName: 'Dragon Boat Festival',
    emoji: '🐲',
    greeting: '端午安康',
    greetingEn: 'HAPPY DRAGON BOAT FESTIVAL',
  },
  '中秋节': {
    id: 'mid_autumn',
    name: '中秋节',
    englishName: 'Mid-Autumn Festival',
    emoji: '🥮',
    greeting: '中秋快乐',
    greetingEn: 'HAPPY MID-AUTUMN FESTIVAL',
  },
  '国庆节': {
    id: 'national_day',
    name: '国庆节',
    englishName: 'National Day',
    emoji: '🇨🇳',
    greeting: '国庆快乐',
    greetingEn: 'HAPPY NATIONAL DAY',
  },
};

/**
 * 解析日期字符串为 Date 对象
 * @param {string} dateStr 格式 YYYY-MM-DD
 * @returns {Date}
 */
function parseDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0);
}

/**
 * 获取指定年份的所有法定假日（休息日）
 * @param {number} year 年份
 * @returns {Array} 假日信息数组
 */
function getHolidaysForYear(year) {
  const holidays = HolidayUtil.getHolidays(year);
  if (!holidays) return [];

  // 过滤出放假日（非调休工作日）
  const restDays = holidays.filter(h => !h.isWork());

  // 按节日名称分组
  const grouped = {};
  restDays.forEach(h => {
    const name = h.getName();
    if (!grouped[name]) {
      grouped[name] = [];
    }
    grouped[name].push(h);
  });

  // 转换为节日信息数组
  const result = [];
  for (const [name, days] of Object.entries(grouped)) {
    const config = HOLIDAY_CONFIG[name];
    if (!config) continue;

    // 按日期排序
    days.sort((a, b) => a.getDay().localeCompare(b.getDay()));

    const startDate = parseDate(days[0].getDay());
    const endDate = parseDate(days[days.length - 1].getDay());
    endDate.setHours(23, 59, 59, 999);

    result.push({
      ...config,
      date: startDate,
      endDate: endDate,
      duration: days.length,
      year: year,
    });
  }

  // 按日期排序
  result.sort((a, b) => a.date.getTime() - b.date.getTime());

  return result;
}

/**
 * 获取下一个节假日信息
 * @param {Date} [now] 当前日期，默认为系统时间
 * @returns {Object|null} 节假日信息
 */
export function getNextHoliday(now = new Date()) {
  const currentYear = now.getFullYear();
  const candidates = [];

  // 获取今年和明年的节假日
  for (const year of [currentYear, currentYear + 1]) {
    const holidays = getHolidaysForYear(year);
    candidates.push(...holidays);
  }

  // 过滤出还未结束的节假日
  const upcoming = candidates.filter(h => h.endDate >= now);

  // 按日期排序，返回最近的
  upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());

  return upcoming[0] || null;
}

/**
 * 获取当前节假日信息（如果今天在某个假期期间）
 * @param {Date} [now] 当前日期
 * @returns {Object|null} 当前节假日信息，不在假期则返回null
 */
export function getCurrentHoliday(now = new Date()) {
  const nextHoliday = getNextHoliday(now);
  if (!nextHoliday) return null;

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  if (nextHoliday.date <= todayStart && todayStart <= nextHoliday.endDate) {
    return {
      ...nextHoliday,
      isToday: nextHoliday.date.getTime() === todayStart.getTime(),
      isHolidayPeriod: true,
    };
  }

  return null;
}

/**
 * 判断是否是清明节期间
 * @param {Date} [now] 当前日期
 * @returns {boolean}
 */
export function isQingmingPeriod(now = new Date()) {
  const current = getCurrentHoliday(now);
  return current?.id === 'qingming';
}

/**
 * 获取完整的节假日状态信息
 * @param {Date} [now] 当前日期
 * @returns {Object} 包含目标日期、节日信息、是否在假期期间等
 */
export function getHolidayStatus(now = new Date()) {
  const current = getCurrentHoliday(now);
  const next = getNextHoliday(now);

  if (current) {
    return {
      targetDate: current.date,
      holiday: current,
      isHolidayPeriod: true,
      isToday: current.isToday,
      isQingming: current.id === 'qingming',
    };
  }

  if (next) {
    return {
      targetDate: next.date,
      holiday: next,
      isHolidayPeriod: false,
      isToday: false,
      isQingming: false,
    };
  }

  // 默认返回下一年元旦
  const nextYear = now.getFullYear() + 1;
  return {
    targetDate: new Date(nextYear, 0, 1, 0, 0, 0),
    holiday: HOLIDAY_CONFIG['元旦节'],
    isHolidayPeriod: false,
    isToday: false,
    isQingming: false,
  };
}
