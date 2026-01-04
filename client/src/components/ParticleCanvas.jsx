import { useRef, useEffect } from 'react';
import { FIREWORK_COLORS } from '../constants';

// Spark particle for firework explosion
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

// Rocket that launches and explodes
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

export function ParticleCanvas({ phase, holiday }) {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const animationRef = useRef(null);

  // 判断是否应该显示烟花（仅春节和元旦最后一天及庆祝阶段）
  const shouldShowFireworks = () => {
    if (!holiday) return false;
    const isNewYearOrSpring = holiday.id === 'new_year' || holiday.id === 'spring_festival';
    if (!isNewYearOrSpring) return false;
    // day1 阶段表示距离节日不到1天，celebration 表示节日当天
    return phase === 'day1' || phase === 'lastHour' || phase === 'lastMinute' || phase === 'lastTenSeconds' || phase === 'celebration';
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const getSpawnChance = (phase) => {
      // 如果不应该显示烟花，返回 0
      if (!shouldShowFireworks()) return 0;

      switch (phase) {
        case 'day1': return 0.02;
        case 'lastHour': return 0.05;
        case 'lastMinute': return 0.1;
        case 'lastTenSeconds': return 0.2;
        case 'celebration': return 0.4;
        default: return 0;
      }
    };

    const explode = (rocket) => {
      const sparkCount = 30 + Math.random() * 50;
      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push(new Spark(rocket.x, rocket.y, rocket.color));
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn new rockets
      if (Math.random() < getSpawnChance(phase)) {
        rocketsRef.current.push(new Rocket(canvas.width, canvas.height));
      }

      // Update and draw rockets
      ctx.globalCompositeOperation = 'lighter';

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

      // Update and draw sparks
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
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
}
