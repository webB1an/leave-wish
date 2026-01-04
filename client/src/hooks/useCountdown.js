import { useState, useEffect, useCallback, useMemo } from 'react';
import { getHolidayStatus } from '../utils/holidays';

/**
 * 倒计时 Hook - 支持智能节假日切换
 * @param {Date} [overrideTargetDate] 可选的覆盖目标日期
 * @returns {Object} 倒计时信息和节假日状态
 */
export function useCountdown(overrideTargetDate = null) {
  // 获取节假日状态
  const holidayStatus = useMemo(() => getHolidayStatus(), []);

  const [targetDate, setTargetDate] = useState(overrideTargetDate || holidayStatus.targetDate);
  const [holiday, setHoliday] = useState(holidayStatus.holiday);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0,
    isHoliday: false,
    phase: 'normal',
  });

  // Update target date if override changes
  useEffect(() => {
    if (overrideTargetDate) {
      setTargetDate(overrideTargetDate);
    }
  }, [overrideTargetDate]);

  // 每分钟检查一次节假日状态（处理跨节日边界）
  useEffect(() => {
    const checkHoliday = () => {
      const status = getHolidayStatus();
      if (status.holiday.id !== holiday.id) {
        setHoliday(status.holiday);
        setTargetDate(status.targetDate);
      }
    };

    const holidayChecker = setInterval(checkHoliday, 60000);
    return () => clearInterval(holidayChecker);
  }, [holiday.id]);

  const calculateTimeLeft = useCallback(() => {
    const now = new Date();
    const status = getHolidayStatus(now);
    const diff = targetDate.getTime() - now.getTime();

    // 节假日期间
    if (status.isHolidayPeriod) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 0,
        isHoliday: true,
        isToday: status.isToday,
        phase: 'celebration',
      };
    }

    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 0,
        isHoliday: true,
        isToday: true,
        phase: 'celebration',
      };
    }

    // Determine phase based on remaining time
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    let phase = 'normal';

    if (diff < 60 * 1000) {
      phase = 'lastTenSeconds';
    } else if (diff < 10 * 60 * 1000) {
      phase = 'lastMinute';
    } else if (diff < 60 * 60 * 1000) {
      phase = 'lastHour';
    } else if (days < 1) {
      phase = 'day1';
    } else if (days < 2) {
      phase = 'day2';
    } else if (days < 3) {
      phase = 'day3';
    } else if (days < 4) {
      phase = 'day4';
    } else if (days < 5) {
      phase = 'day5';
    } else if (days < 6) {
      phase = 'day6';
    } else if (days < 7) {
      phase = 'day7';
    } else if (days < 8) {
      phase = 'day8';
    } else if (days < 9) {
      phase = 'day9';
    } else if (days < 10) {
      phase = 'day10';
    }

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      total: diff,
      isHoliday: false,
      isToday: false,
      phase,
    };
  }, [targetDate]);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [calculateTimeLeft]);

  return {
    ...timeLeft,
    holiday,
    isQingming: holiday.id === 'qingming',
    targetYear: targetDate.getFullYear(),
  };
}
