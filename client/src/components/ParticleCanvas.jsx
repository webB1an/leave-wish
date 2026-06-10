import { useRef, useEffect } from 'react';
import { FIREWORK_COLORS, STAR_COLORS, METEOR_COLORS } from '../constants';

// ============================================
// 基础粒子类
// ============================================

// 浮动星星粒子 - 日常背景效果
class Star {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.reset();
  }

  reset() {
    this.x = Math.random() * this.width;
    this.y = Math.random() * this.height;
    this.size = Math.random() * 2 + 0.5; // 0.5-2.5px
    this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
    this.alpha = Math.random() * 0.5 + 0.2; // 0.2-0.7
    this.baseAlpha = this.alpha;
    this.twinkleSpeed = Math.random() * 0.02 + 0.01;
    this.twinkleOffset = Math.random() * Math.PI * 2;
    // 缓慢漂移
    this.vx = (Math.random() - 0.5) * 0.15;
    this.vy = (Math.random() - 0.5) * 0.1;
  }

  update(time) {
    // 闪烁效果
    this.alpha = this.baseAlpha + Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.3;
    this.alpha = Math.max(0.1, Math.min(0.9, this.alpha));

    // 缓慢漂移
    this.x += this.vx;
    this.y += this.vy;

    // 边界循环
    if (this.x < 0) this.x = this.width;
    if (this.x > this.width) this.x = 0;
    if (this.y < 0) this.y = this.height;
    if (this.y > this.height) this.y = 0;
  }

  draw(ctx) {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();

    // 添加微弱光晕
    if (this.size > 1.5) {
      ctx.globalAlpha = this.alpha * 0.3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// 流星粒子
class Meteor {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.reset();
  }

  reset() {
    // 从屏幕右上方向左下划过
    this.x = this.width * 0.3 + Math.random() * this.width * 0.7;
    this.y = -20;
    this.length = Math.random() * 80 + 40; // 尾巴长度
    this.speed = Math.random() * 8 + 6;
    this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.3; // 大约45度角
    this.vx = -Math.cos(this.angle) * this.speed;
    this.vy = Math.sin(this.angle) * this.speed;
    this.color = METEOR_COLORS[Math.floor(Math.random() * METEOR_COLORS.length)];
    this.alpha = 0.8;
    this.active = true;
    this.size = Math.random() * 1.5 + 1;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    // 逐渐变淡
    if (this.y > this.height * 0.6) {
      this.alpha -= 0.02;
    }

    // 超出边界或完全透明后标记为非活跃
    if (this.x < -50 || this.y > this.height + 50 || this.alpha <= 0) {
      this.active = false;
    }
  }

  draw(ctx) {
    if (!this.active) return;

    ctx.globalAlpha = this.alpha;

    // 绘制流星尾巴（渐变）
    const tailX = this.x - this.vx * (this.length / this.speed);
    const tailY = this.y - this.vy * (this.length / this.speed);

    const gradient = ctx.createLinearGradient(tailX, tailY, this.x, this.y);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(0.7, this.color + '40');
    gradient.addColorStop(1, this.color);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = this.size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();

    // 流星头部亮点
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size + 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  }
}

// 烟花火花粒子 - 爆炸效果
class Spark {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alpha = 1;
    this.color = color;
    this.decay = Math.random() * 0.015 + 0.005;
    this.gravity = 0.05;
    this.size = Math.random() * 2 + 1;
  }

  update() {
    this.vx *= 0.95;
    this.vy *= 0.95;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// 烟花火箭 - 发射并爆炸
class Rocket {
  constructor(width, height) {
    this.x = Math.random() * width;
    this.y = height;
    this.targetY = height * (0.1 + Math.random() * 0.4);
    this.color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = -(Math.random() * 4 + 8);
    this.exploded = false;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.1;
    if (this.vy >= -0.5 || this.y <= this.targetY) {
      this.exploded = true;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Trail
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(this.x - this.vx * 2, this.y - this.vy * 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================
// 主组件
// ============================================

export function ParticleCanvas({ phase, holiday }) {
  const canvasRef = useRef(null);
  const starsRef = useRef([]);
  const meteorsRef = useRef([]);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const animationRef = useRef(null);
  const timeRef = useRef(0);
  const lastMeteorTimeRef = useRef(0);

  // 判断是否应该显示烟花（仅春节和元旦最后一天及庆祝阶段）
  const shouldShowFireworks = (currentPhase, currentHoliday) => {
    if (!currentHoliday) return false;
    const isNewYearOrSpring = currentHoliday.id === 'new_year' || currentHoliday.id === 'spring_festival';
    if (!isNewYearOrSpring) return false;
    return currentPhase === 'day1' || currentPhase === 'lastHour' || currentPhase === 'lastMinute' || currentPhase === 'lastTenSeconds' || currentPhase === 'celebration';
  };

  // 获取星星数量（根据阶段调整）
  const getStarCount = (currentPhase, width, height) => {
    const baseCount = Math.floor((width * height) / 15000); // 基础密度
    switch (currentPhase) {
      case 'celebration':
        return Math.floor(baseCount * 1.5); // 庆祝时更多星星
      case 'lastTenSeconds':
      case 'lastMinute':
      case 'lastHour':
        return Math.floor(baseCount * 1.2);
      default:
        return baseCount; // 日常状态
    }
  };

  // 获取流星生成几率
  const getMeteorChance = (currentPhase) => {
    switch (currentPhase) {
      case 'celebration':
        return 0.008; // 庆祝时流星更频繁
      case 'lastTenSeconds':
        return 0.005;
      case 'lastMinute':
      case 'lastHour':
        return 0.003;
      default:
        return 0.001; // 日常状态偶尔有流星
    }
  };

  // 获取烟花生成几率
  const getFireworkChance = (currentPhase, currentHoliday) => {
    if (!shouldShowFireworks(currentPhase, currentHoliday)) return 0;

    switch (currentPhase) {
      case 'day1': return 0.02;
      case 'lastHour': return 0.05;
      case 'lastMinute': return 0.1;
      case 'lastTenSeconds': return 0.2;
      case 'celebration': return 0.4;
      default: return 0;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // 重新初始化星星
      const starCount = getStarCount(phase, canvas.width, canvas.height);
      starsRef.current = [];
      for (let i = 0; i < starCount; i++) {
        starsRef.current.push(new Star(canvas.width, canvas.height));
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const explode = (rocket) => {
      const sparkCount = 30 + Math.random() * 50;
      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push(new Spark(rocket.x, rocket.y, rocket.color));
      }
    };

    const render = () => {
      timeRef.current += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // ============================================
      // 1. 绘制浮动星星（始终显示）
      // ============================================
      for (const star of starsRef.current) {
        star.update(timeRef.current);
        star.draw(ctx);
      }

      // ============================================
      // 2. 生成和绘制流星
      // ============================================
      const meteorChance = getMeteorChance(phase);
      if (Math.random() < meteorChance && timeRef.current - lastMeteorTimeRef.current > 60) {
        meteorsRef.current.push(new Meteor(canvas.width, canvas.height));
        lastMeteorTimeRef.current = timeRef.current;
      }

      for (let i = meteorsRef.current.length - 1; i >= 0; i--) {
        const meteor = meteorsRef.current[i];
        meteor.update();
        if (!meteor.active) {
          meteorsRef.current.splice(i, 1);
        } else {
          meteor.draw(ctx);
        }
      }

      // ============================================
      // 3. 烟花效果（仅在特定阶段）
      // ============================================
      ctx.globalCompositeOperation = 'lighter';

      // 生成新烟花
      const fireworkChance = getFireworkChance(phase, holiday);
      if (Math.random() < fireworkChance) {
        rocketsRef.current.push(new Rocket(canvas.width, canvas.height));
      }

      // 更新和绘制火箭
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.update();
        if (r.exploded) {
          explode(r);
          rocketsRef.current.splice(i, 1);
        } else {
          r.draw(ctx);
        }
      }

      // 更新和绘制火花
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.update();
        if (s.alpha <= 0) {
          sparksRef.current.splice(i, 1);
        } else {
          s.draw(ctx);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [phase, holiday]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
}
