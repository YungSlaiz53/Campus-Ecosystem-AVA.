import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  Shield,
  Cpu,
  BookOpen,
  MapPin,
  Bot
} from 'lucide-react';

interface WelcomeHomepageProps {
  onProceed: () => void;
  onAdminClick?: () => void;
}

export const WelcomeHomepage: React.FC<WelcomeHomepageProps> = ({
  onProceed,
  onAdminClick
}) => {
  const [isRippling, setIsRippling] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Background Interactive Particle System
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle nodes definition
    const particleCount = Math.min(Math.floor((width * height) / 18000), 50);
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }> = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint connections between nearby particles
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.x < 0 || p1.x > width) p1.vx *= -1;
        if (p1.y < 0 || p1.y > height) p1.vy *= -1;

        // Draw particle dot
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 197, 24, ${p1.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(245, 197, 24, ${0.12 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsRippling(true);
    setTimeout(() => setIsRippling(false), 600);
    onProceed();
  };

  return (
    <div
      role="main"
      aria-label="Campus Ecosystem Landing Page"
      className="relative min-h-screen bg-[#0B0D11] text-white flex flex-col justify-between overflow-hidden selection:bg-[#F5C518] selection:text-[#0B0D11] font-sans"
    >
      {/* Animated Background Canvas & Glow Orbs */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-0 opacity-70"
      />

      {/* Top Ambient Cyber Gold Light Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#F5C518]/10 blur-[140px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-1/3 left-1/3 w-[400px] h-[300px] bg-amber-600/10 blur-[130px] rounded-full pointer-events-none z-0" />

      {/* 1. Header (Minimal Header) */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#141821] border border-[#F5C518]/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,197,24,0.15)]">
            <GraduationCap className="w-5 h-5 text-[#F5C518]" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-wider text-white uppercase flex items-center gap-2">
              CAMPUS ECOSYSTEM
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-[#F5C518]/10 text-[#F5C518] border border-[#F5C518]/30 rounded-full">
                OFFLINE AI
              </span>
            </h1>
            <p className="text-[11px] text-[#9CA3AF] font-medium">ABU Smart Campus Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141821] border border-[#2A2E35] text-xs text-[#9CA3AF]">
            <Cpu className="w-3.5 h-3.5 text-[#F5C518]" />
            <span className="hidden md:inline font-mono text-[11px]">Local Engine: Active</span>
          </div>

          {onAdminClick && (
            <button
              onClick={onAdminClick}
              className="text-xs font-semibold text-[#9CA3AF] hover:text-[#F5C518] transition-colors px-2 py-1"
              title="Admin & Staff Portal"
            >
              Admin Portal
            </button>
          )}
        </div>
      </header>

      {/* 2. Hero Section */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 py-12 max-w-5xl mx-auto">
        
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#141821] border border-[#F5C518]/30 text-[#F5C518] text-xs font-bold tracking-wide uppercase shadow-lg shadow-[#F5C518]/5 mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F5C518] animate-pulse" />
          <span>Next-Generation Connected Campus</span>
        </motion.div>

        {/* Hero Title with Fly-In Animation */}
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight uppercase leading-none text-white drop-shadow-md mb-4"
        >
          CAMPUS <span className="bg-gradient-to-r from-[#F5C518] via-[#FFE57F] to-[#E5B50F] bg-clip-text text-transparent">ECOSYSTEM</span>
        </motion.h1>

        {/* Motto with Fade-In */}
        <motion.p
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-lg sm:text-2xl md:text-3xl font-bold text-[#F5C518] tracking-tight mb-6 max-w-3xl"
        >
          "Empowering Campus Life Through Connected Intelligence"
        </motion.p>

        {/* Description with Upward Fade */}
        <motion.p
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-sm sm:text-base md:text-lg text-[#9CA3AF] max-w-2xl sm:max-w-3xl leading-relaxed font-normal mb-10"
        >
          Your privacy-first offline AI campus engine. Practice lecture quizzes to earn reward points, track facility reports, and consult your career advisor.
        </motion.p>

        {/* Feature Pill Chips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10 w-full max-w-2xl"
        >
          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#141821] border border-[#2A2E35] text-xs font-semibold text-gray-300">
            <BookOpen className="w-3.5 h-3.5 text-[#F5C518]" />
            <span>Learn-to-Earn</span>
          </div>
          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#141821] border border-[#2A2E35] text-xs font-semibold text-gray-300">
            <Shield className="w-3.5 h-3.5 text-[#F5C518]" />
            <span>Campus Pulse</span>
          </div>
          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#141821] border border-[#2A2E35] text-xs font-semibold text-gray-300">
            <MapPin className="w-3.5 h-3.5 text-[#F5C518]" />
            <span>Navigator</span>
          </div>
          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#141821] border border-[#2A2E35] text-xs font-semibold text-gray-300">
            <Bot className="w-3.5 h-3.5 text-[#F5C518]" />
            <span>AI Advisor</span>
          </div>
        </motion.div>

        {/* Large Proceed Button */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="relative group"
        >
          {/* Subtle Glowing Background Blur */}
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#F5C518] via-amber-400 to-[#F5C518] blur-xl opacity-40 group-hover:opacity-80 transition duration-500" />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleButtonClick}
            aria-label="Proceed to Registration"
            className="relative px-10 py-4 sm:px-14 sm:py-5 rounded-2xl bg-gradient-to-r from-[#F5C518] via-[#FFD700] to-[#E5B50F] text-[#0B0D11] font-black text-lg sm:text-xl tracking-wide uppercase transition-all duration-300 shadow-[0_0_30px_rgba(245,197,24,0.4)] hover:shadow-[0_0_50px_rgba(245,197,24,0.7)] flex items-center justify-center gap-3 overflow-hidden"
          >
            {/* Ripple Effect Animation Overlay */}
            {isRippling && (
              <span className="absolute inset-0 bg-white/30 rounded-2xl animate-ping pointer-events-none" />
            )}

            <span>Proceed</span>
            <ArrowRight className="w-6 h-6 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>
        </motion.div>

        <p className="text-xs text-[#9CA3AF] mt-4 font-mono">
          First-time students will be guided to registration.
        </p>

      </div>

      {/* 3. Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 border-t border-[#2A2E35]/60 text-center text-xs text-[#9CA3AF] space-y-2">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 font-semibold text-gray-300">
          <span className="text-white font-bold">Campus Ecosystem</span>
          <span className="hidden sm:inline text-[#2A2E35]">•</span>
          <span>ABU Smart Campus Platform</span>
          <span className="hidden sm:inline text-[#2A2E35]">•</span>
          <span className="text-[#F5C518] font-medium">Empowering Campus Life Through Connected Intelligence</span>
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px] text-[#9CA3AF]">
          <span className="bg-[#141821] px-2.5 py-0.5 rounded-full border border-[#2A2E35] font-mono">
            Version 1.0
          </span>
          <span>Copyright © 2026 Campus Ecosystem</span>
        </div>
      </footer>
    </div>
  );
};
