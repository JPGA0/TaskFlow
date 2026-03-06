import { useEffect, useRef } from 'react';

interface BackgroundEffectProps {
  type?: 'particles' | 'waves' | 'geometric' | 'none';
  intensity?: 'low' | 'medium' | 'high';
  color?: string;
}

// Helper function to convert hex to RGB
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '255, 255, 255';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

export default function BackgroundEffect({ type = 'particles', intensity = 'medium', color = '#3b82f6' }: BackgroundEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (type === 'particles' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const particles: Array<{
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        opacity: number;
      }> = [];

      const particleCount = intensity === 'low' ? 30 : intensity === 'medium' ? 50 : 80;

      // Create particles
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 3 + 1,
          opacity: Math.random() * 0.5 + 0.1,
        });
      }

      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((particle, index) => {
          // Update position
          particle.x += particle.vx;
          particle.y += particle.vy;

          // Wrap around edges
          if (particle.x < 0) particle.x = canvas.width;
          if (particle.x > canvas.width) particle.x = 0;
          if (particle.y < 0) particle.y = canvas.height;
          if (particle.y > canvas.height) particle.y = 0;

          // Draw particle
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${hexToRgb(color)}, ${particle.opacity})`;
          ctx.fill();

          // Draw connections to nearby particles
          particles.slice(index + 1).forEach(otherParticle => {
            const dx = particle.x - otherParticle.x;
            const dy = particle.y - otherParticle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
              ctx.beginPath();
              ctx.moveTo(particle.x, particle.y);
              ctx.lineTo(otherParticle.x, otherParticle.y);
              ctx.strokeStyle = `rgba(${hexToRgb(color)}, ${(100 - distance) / 100 * 0.1})`;
              ctx.stroke();
            }
          });
        });

        requestAnimationFrame(animate);
      };

      animate();

      const handleResize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [type, intensity]);

  if (type === 'particles') {
    return (
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0 opacity-8"
        style={{ mixBlendMode: 'overlay' }}
      />
    );
  }

  if (type === 'waves') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <svg
          className="absolute bottom-0 w-full h-32 opacity-6"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 C300,100 600,20 900,60 C1050,80 1200,40 1200,60 L1200,120 L0,120 Z"
            fill={`rgba(${hexToRgb(color)}, 0.08)`}
          />
          <path
            d="M0,80 C250,120 500,40 750,80 C900,100 1050,60 1200,80 L1200,120 L0,120 Z"
            fill={`rgba(${hexToRgb(color)}, 0.04)`}
          />
        </svg>
      </div>
    );
  }

  if (type === 'geometric') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 opacity-4">
        <div className="absolute top-20 left-20 w-32 h-32 border-2 rotate-45 animate-pulse" style={{ borderColor: `rgba(${hexToRgb(color)}, 0.15)` }} />
        <div className="absolute top-40 right-32 w-24 h-24 rotate-12 animate-bounce" style={{ backgroundColor: `rgba(${hexToRgb(color)}, 0.08)`, animationDelay: '1s' }} />
        <div className="absolute bottom-32 left-1/3 w-16 h-16 rounded-full animate-ping" style={{ border: `1px solid rgba(${hexToRgb(color)}, 0.2)`, animationDelay: '2s' }} />
        <div className="absolute bottom-20 right-20 w-20 h-20 rotate-45 animate-pulse" style={{ background: `linear-gradient(135deg, rgba(${hexToRgb(color)}, 0.15) 0%, transparent 100%)`, animationDelay: '0.5s' }} />
      </div>
    );
  }

  return null;
}