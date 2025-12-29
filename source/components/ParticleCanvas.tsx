import React, { useEffect, useRef } from 'react';
import { CountdownPhase } from '../types';

interface ParticleCanvasProps {
  phase: CountdownPhase;
}

// Color palette for fireworks
const FIREWORK_COLORS = [
  '#FFD700', // Gold
  '#FF4500', // OrangeRed
  '#FF69B4', // HotPink
  '#00FFFF', // Cyan
  '#ADFF2F', // GreenYellow
  '#FFFFFF', // White
  '#FF1493', // DeepPink
  '#7B68EE', // MediumSlateBlue
];

class Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  decay: number;
  gravity: number;
  size: number;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    // Random spread
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    
    this.alpha = 1;
    this.color = color;
    this.decay = Math.random() * 0.015 + 0.005; // Fade out speed
    this.gravity = 0.05; // Gravity strength
    this.size = Math.random() * 2 + 1;
  }

  update() {
    this.vx *= 0.95; // Air resistance
    this.vy *= 0.95; 
    this.vy += this.gravity; // Gravity
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

class Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  exploded: boolean = false;
  targetY: number;

  constructor(width: number, height: number) {
    this.x = Math.random() * width;
    this.y = height;
    this.targetY = height * (0.1 + Math.random() * 0.4); // Target top 10-50% of screen
    this.color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    
    // Launch speed mostly vertical with slight random angle
    this.vx = (Math.random() - 0.5) * 2; 
    this.vy = -(Math.random() * 4 + 8); // Fast upward speed
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    // Gravity effect on rocket (slows down as it goes up)
    this.vy += 0.1;

    // Explode if reached peak or target or starts falling
    if (this.vy >= -0.5 || this.y <= this.targetY) {
      this.exploded = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Simple trail
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(this.x - this.vx * 2, this.y - this.vy * 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

class FireworkSystem {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  rockets: Rocket[] = [];
  sparks: Spark[] = [];
  phase: CountdownPhase;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number, phase: CountdownPhase) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.phase = phase;
  }

  updatePhase(newPhase: CountdownPhase) {
    this.phase = newPhase;
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  spawnFirework() {
    this.rockets.push(new Rocket(this.width, this.height));
  }

  explode(rocket: Rocket) {
    const sparkCount = 30 + Math.random() * 50; // Random explosion size
    for (let i = 0; i < sparkCount; i++) {
      this.sparks.push(new Spark(rocket.x, rocket.y, rocket.color));
    }
  }

  update() {
    // 1. Determine spawn rate based on Phase
    let spawnChance = 0.02; // Normal: ~1 per second (assuming 60fps)
    if (this.phase === CountdownPhase.WARMUP) spawnChance = 0.05;
    if (this.phase === CountdownPhase.EXCITED) spawnChance = 0.1;
    if (this.phase === CountdownPhase.FINAL) spawnChance = 0.2;
    if (this.phase === CountdownPhase.CELEBRATION) spawnChance = 0.4;

    if (Math.random() < spawnChance) {
      this.spawnFirework();
    }

    // 2. Update Rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.update();
      if (r.exploded) {
        this.explode(r);
        this.rockets.splice(i, 1);
      }
    }

    // 3. Update Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.update();
      if (s.alpha <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    // Add composite operation for glowing effect
    this.ctx.globalCompositeOperation = 'lighter';

    this.rockets.forEach(r => r.draw(this.ctx));
    this.sparks.forEach(s => s.draw(this.ctx));
    
    this.ctx.globalCompositeOperation = 'source-over';
  }
}

const ParticleCanvas: React.FC<ParticleCanvasProps> = ({ phase }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const systemRef = useRef<FireworkSystem | null>(null);

  useEffect(() => {
    if (systemRef.current) {
      systemRef.current.updatePhase(phase);
    }
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (systemRef.current) {
        systemRef.current.resize(canvas.width, canvas.height);
      } else {
        systemRef.current = new FireworkSystem(ctx, canvas.width, canvas.height, phase);
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    let animationFrameId: number;

    const render = () => {
      if (systemRef.current) {
        systemRef.current.update();
        systemRef.current.draw();
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};

export default ParticleCanvas;