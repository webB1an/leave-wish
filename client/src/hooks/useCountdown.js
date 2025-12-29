import { useState, useEffect, useCallback } from 'react';
import { TARGET_DATE } from '../constants';

export function useCountdown(overrideTargetDate = null) {
  const [targetDate, setTargetDate] = useState(overrideTargetDate || TARGET_DATE);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0,
    isNewYear: false,
    phase: 'normal',
  });

  // Update target date if override changes
  useEffect(() => {
    if (overrideTargetDate) {
      setTargetDate(overrideTargetDate);
    }
  }, [overrideTargetDate]);

  const calculateTimeLeft = useCallback(() => {
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();

    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 0,
        isNewYear: true,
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
      isNewYear: false,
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

  return timeLeft;
}
