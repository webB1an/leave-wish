import { Blessing, CountdownPhase } from '../types';
import { COLORS } from '../constants';

// Simulating a database
let blessingsStore: Blessing[] = [];

const generateRandomPosition = () => {
  // Avoid the exact center where the countdown is
  // Simple strategy: random anywhere, UI layer handles z-index or avoidance if needed
  // For better visualization, we'll keep them somewhat centered but spread out
  return {
    x: Math.random() * 80 + 10, // 10% to 90% width
    y: Math.random() * 60 + 20, // 20% to 80% height
  };
};

const getRandomColor = () => {
  const colors = [COLORS.GOLD, COLORS.RED, COLORS.WHITE, COLORS.ORANGE];
  return colors[Math.floor(Math.random() * colors.length)];
};

const getRandomSize = () => {
  const sizes = ['text-xl', 'text-2xl', 'text-3xl'];
  return sizes[Math.floor(Math.random() * sizes.length)];
};

export const submitBlessing = async (text: string): Promise<Blessing> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  // Simulate AI moderation (simple length check or keyword check mock)
  if (text.toLowerCase().includes('bad')) {
    throw new Error('CONTENT_REJECTED');
  }

  const newBlessing: Blessing = {
    id: Math.random().toString(36).substr(2, 9),
    text,
    timestamp: Date.now(),
    ...generateRandomPosition(),
    color: getRandomColor(),
    size: getRandomSize(),
  };

  blessingsStore.push(newBlessing);
  
  // Cleanup old ones to keep memory low in this mock
  if (blessingsStore.length > 50) {
    blessingsStore = blessingsStore.slice(-50);
  }

  return newBlessing;
};

export const fetchBlessings = async (): Promise<Blessing[]> => {
  // Simulate fetching recent blessings
  // In a real app, this would get the last N approved blessings
  return [...blessingsStore];
};

// Simulate WebSocket receiving a blessing from "someone else" occasionally
export const subscribeToBlessings = (callback: (blessing: Blessing) => void) => {
  const interval = setInterval(() => {
    // 30% chance to receive a fake blessing from "others" every 5 seconds
    if (Math.random() > 0.7) {
      const presets = [
        "Happy New Year! 🎉",
        "Best wishes from Beijing!",
        "Peace and Love ❤️",
        "Hello 2025!",
        "身体健康 💪"
      ];
      const randomText = presets[Math.floor(Math.random() * presets.length)];
      
      const mockIncoming: Blessing = {
        id: Math.random().toString(36).substr(2, 9),
        text: randomText,
        timestamp: Date.now(),
        ...generateRandomPosition(),
        color: getRandomColor(),
        size: getRandomSize(),
      };
      
      blessingsStore.push(mockIncoming);
      callback(mockIncoming);
    }
  }, 5000);

  return () => clearInterval(interval);
};