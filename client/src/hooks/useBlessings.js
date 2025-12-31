import { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { COLORS } from '../constants';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3002';
const BLESSING_LIFETIME = 10000; // 每条显示10秒
const POLLING_INTERVAL = 30000; // 30 秒轮询一次

// 根据阶段配置显示参数（从10天开始逐渐变化）
const PHASE_CONFIGS = {
  normal: { maxDisplay: 8, interval: 3000 },    // > 10天
  day10: { maxDisplay: 10, interval: 2800 },    // 第10天
  day9: { maxDisplay: 11, interval: 2600 },     // 第9天
  day8: { maxDisplay: 12, interval: 2400 },     // 第8天
  day7: { maxDisplay: 13, interval: 2200 },     // 第7天
  day6: { maxDisplay: 14, interval: 2000 },     // 第6天
  day5: { maxDisplay: 15, interval: 1900 },     // 第5天
  day4: { maxDisplay: 17, interval: 1800 },     // 第4天
  day3: { maxDisplay: 19, interval: 1600 },     // 第3天
  day2: { maxDisplay: 22, interval: 1400 },     // 第2天
  day1: { maxDisplay: 25, interval: 1200 },     // 最后1天
  lastHour: { maxDisplay: 30, interval: 1000 }, // 最后1小时
  lastMinute: { maxDisplay: 40, interval: 800 },// 最后10分钟
  lastTenSeconds: { maxDisplay: 50, interval: 500 }, // 最后1分钟
  celebration: { maxDisplay: 60, interval: 300 },    // 新年庆祝
};

const BLESSING_COLORS = [
  '#FBBF24', // Gold (matches --primary-gold)
  '#FB7185', // Rose (matches --accent-rose)
  '#34D399', // Green
  '#A78BFA', // Purple
  '#60A5FA', // Blue
  '#F472B6', // Pink
  '#FEF3C7', // Warm white
];
const SIZE_CLASSES = ['text-base', 'text-lg', 'text-xl'];

export function useBlessings(phase = 'normal') {
  const [displayBlessings, setDisplayBlessings] = useState([]);
  const [allBlessings, setAllBlessings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);
  const currentIndexRef = useRef(0);
  const intervalRef = useRef(null);
  const pollingRef = useRef(null);
  const phaseRef = useRef(phase);

  // 更新 phase ref
  useEffect(() => {
    phaseRef.current = phase;
    console.log(`Phase changed to: ${phase}, config:`, PHASE_CONFIGS[phase]);
  }, [phase]);

  // 获取当前阶段配置
  const getConfig = useCallback(() => {
    return PHASE_CONFIGS[phaseRef.current] || PHASE_CONFIGS.normal;
  }, []);

  // Generate random display properties - 根据文本长度动态计算位置
  const generateDisplayProps = useCallback((textLength = 10) => {
    // 根据文本长度计算 x 坐标的最大值
    // 每个字符大约占 2-3% 宽度（取决于字体大小）
    // 保守估计：每个字符占 3%，长文本需要更小的 maxX
    const charWidth = 3; // 每个字符约占屏幕宽度的 3%
    const estimatedWidth = textLength * charWidth;
    const maxX = Math.max(5, 95 - estimatedWidth); // 确保不超出右边界，最小留 5%
    const minX = 2;

    return {
      displayId: `${Date.now()}-${Math.random()}`,
      x: minX + Math.random() * (maxX - minX), // 根据文本长度动态计算水平范围
      y: 5 + Math.random() * 80, // 5% - 85% 垂直范围，避开顶部标题和底部输入框
      color: BLESSING_COLORS[Math.floor(Math.random() * BLESSING_COLORS.length)],
      sizeClass: SIZE_CLASSES[Math.floor(Math.random() * SIZE_CLASSES.length)],
      timestamp: Date.now(),
    };
  }, []);

  // Add blessing to display
  const addBlessingToDisplay = useCallback((blessing) => {
    setDisplayBlessings(prev => {
      const textLength = blessing.text?.length || 10;
      const newBlessing = {
        ...blessing,
        ...generateDisplayProps(textLength),
      };

      const updated = [...prev, newBlessing];
      const { maxDisplay } = getConfig();

      if (updated.length > maxDisplay) {
        return updated.slice(updated.length - maxDisplay);
      }

      return updated;
    });
  }, [generateDisplayProps, getConfig]);

  // Remove expired blessings
  useEffect(() => {
    const cleanupTimer = setInterval(() => {
      const now = Date.now();
      setDisplayBlessings(prev =>
        prev.filter(b => now - b.timestamp < BLESSING_LIFETIME)
      );
    }, 1000);

    return () => clearInterval(cleanupTimer);
  }, []);

  // Fetch all blessings from database (初次加载)
  const fetchAllBlessings = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/blessings`);
      if (response.ok) {
        const data = await response.json();
        setAllBlessings(data.blessings || []);
        currentIndexRef.current = 0;
      }
    } catch (err) {
      console.error('Failed to fetch blessings:', err);
    }
  }, []);

  // Fetch new blessings and merge (增量更新)
  const fetchNewBlessings = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/blessings`);
      if (response.ok) {
        const data = await response.json();
        const newBlessings = data.blessings || [];

        setAllBlessings(prev => {
          // 找出不存在的新数据
          const existingIds = new Set(prev.map(b => b._id));
          const uniqueNewBlessings = newBlessings.filter(b => !existingIds.has(b._id));

          if (uniqueNewBlessings.length > 0) {
            console.log(`Fetched ${uniqueNewBlessings.length} new blessings`);
            // 将新数据添加到头部
            return [...uniqueNewBlessings, ...prev];
          }
          return prev;
        });
      }
    } catch (err) {
      console.error('Failed to fetch new blessings:', err);
    }
  }, []);

  // Rotation logic with dynamic interval
  useEffect(() => {
    const tick = () => {
      if (allBlessings.length === 0) return;

      const blessing = allBlessings[currentIndexRef.current];
      if (blessing) {
        addBlessingToDisplay(blessing);
      }

      currentIndexRef.current = (currentIndexRef.current + 1) % allBlessings.length;
    };

    // 使用递归 setTimeout 实现动态间隔
    const scheduleNext = () => {
      const { interval } = getConfig();
      intervalRef.current = setTimeout(() => {
        tick();
        scheduleNext();
      }, interval);
    };

    tick(); // 立即执行一次
    scheduleNext();

    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current);
      }
    };
  }, [allBlessings, addBlessingToDisplay, getConfig]);

  // Submit blessing
  const submitBlessing = useCallback(async (text) => {
    if (!text || text.trim().length === 0) {
      setError('请输入祝福内容');
      return false;
    }

    if (text.length > 20) {
      setError('祝福内容不能超过20个字符');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/api/blessings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'CONTENT_REJECTED') {
          setError('您的祝福内容包含不当信息，请修改后重试');
        } else if (data.error === 'RATE_LIMIT') {
          setError('发送太频繁，请稍后再试');
        } else {
          setError(data.message || '发送失败，请稍后重试');
        }
        return false;
      }

      setAllBlessings(prev => [data.blessing, ...prev]);
      addBlessingToDisplay(data.blessing);

      return true;
    } catch (err) {
      console.error('Submit failed:', err);
      setError('网络错误，请检查连接');
      return false;
    } finally {
      setLoading(false);
    }
  }, [addBlessingToDisplay]);

  // WebSocket connection and polling
  useEffect(() => {
    socketRef.current = io(API_BASE);

    socketRef.current.on('connect', () => {
      console.log('WebSocket connected');
    });

    socketRef.current.on('new-blessing', (blessing) => {
      setAllBlessings(prev => {
        const exists = prev.some(b => b._id === blessing.id);
        if (!exists) {
          return [blessing, ...prev];
        }
        return prev;
      });
      addBlessingToDisplay(blessing);
    });

    socketRef.current.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    fetchAllBlessings();

    // 启动轮询 (作为 WebSocket 的补充)
    pollingRef.current = setInterval(() => {
      fetchNewBlessings();
    }, POLLING_INTERVAL);

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [addBlessingToDisplay, fetchAllBlessings, fetchNewBlessings]);

  return {
    blessings: displayBlessings,
    loading,
    error,
    submitBlessing,
    clearError: () => setError(null),
  };
}
