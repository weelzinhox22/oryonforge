'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Zap, ArrowRight, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
  isSubmitting: boolean;
}

export default function Onboarding({ onComplete, isSubmitting }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const steps = [
    {
      titleHighlight: 'A ARENA',
      titleRest: ' TE CHAMA',
      subtitle: 'Oryon Forge não é só um app, é uma arena competitiva.',
      details: 'Mostre do que você é capaz registrando seus treinos.',
      image: '/oryonforgeico.png',
      color: 'text-[#cccc00]',
      glowColor: 'drop-shadow-[0_0_20px_rgba(204,204,0,0.6)]',
      bg: 'bg-[#cccc00]/10',
      border: 'border-[#cccc00]/30',
      iconContainerStyle: 'w-24 h-24'
    },
    {
      titleHighlight: 'GANHE',
      titleRest: ' PONTOS',
      subtitle: 'Ganhe pontos por cada atividade realizada.',
      details: 'Limite diário: 4 pontos.',
      icon: Zap,
      color: 'text-[#cccc00]',
      glowColor: 'drop-shadow-[0_0_25px_rgba(204,204,0,0.8)]',
      bg: 'bg-[#cccc00]/10',
      border: 'border-[#cccc00]/30',
      iconContainerStyle: 'w-16 h-16'
    },
    {
      titleHighlight: 'A',
      titleRest: ' CONCORRÊNCIA',
      subtitle: 'Compare seus pontos e descubra quem é o campeão.',
      details: 'Crie grupos com seus amigos e domine a arena.',
      icon: Trophy,
      color: 'text-[#cccc00]',
      glowColor: 'drop-shadow-[0_0_20px_rgba(204,204,0,0.6)]',
      bg: 'bg-[#cccc00]/10',
      border: 'border-[#cccc00]/30',
      iconContainerStyle: 'w-16 h-16'
    }
  ];

  const nextStep = () => {
    if (step < steps.length - 1) {
      setDirection(1);
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    }
  };

  const variants = {
    enter: (direction: number) => {
      return {
        x: direction > 0 ? 50 : -50,
        opacity: 0,
        scale: 0.95
      };
    },
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => {
      return {
        zIndex: 0,
        x: direction < 0 ? 50 : -50,
        opacity: 0,
        scale: 0.95
      };
    }
  };

  const handleDragEnd = (e: any, { offset, velocity }: any) => {
    const swipe = Math.abs(offset.x) * velocity.x;

    if (swipe < -10000) {
      nextStep();
    } else if (swipe > 10000) {
      prevStep();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Background Image persistent across all steps */}
      <div className="absolute inset-0 z-0 bg-[url('/onboarding.webp')] bg-cover bg-center pointer-events-none opacity-40">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/40 to-transparent" />
      </div>

      {/* Decorative background glow & geometric lines */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#cccc00]/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" 
        style={{ 
          backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', 
          backgroundSize: '40px 40px', 
          WebkitMaskImage: 'radial-gradient(circle at center, black 0%, transparent 100%)' 
        }} 
      />

      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={step}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 },
            scale: { duration: 0.3 }
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={1}
          onDragEnd={handleDragEnd}
          className="w-full max-w-sm flex flex-col items-center text-center relative z-10 cursor-grab active:cursor-grabbing"
        >
          {/* Icon Container with glowing layers */}
          <div className="relative mb-10">
            <div className={`absolute inset-0 rounded-full ${steps[step].bg} blur-xl scale-150 opacity-50`} />
            <div className={`w-40 h-40 rounded-full flex items-center justify-center glass-card border ${steps[step].border} relative z-10`}>
              <div className={`w-36 h-36 rounded-full flex items-center justify-center ${steps[step].bg} border border-white/5`}>
                {steps[step].image ? (
                  <img 
                    src={steps[step].image} 
                    alt="Logo" 
                    className={`w-28 h-28 object-contain ${steps[step].glowColor}`} 
                  />
                ) : (
                  (() => {
                    const Icon = steps[step].icon;
                    return <Icon size={72} className={`${steps[step].color} ${steps[step].glowColor}`} />;
                  })()
                )}
              </div>
            </div>
          </div>

          {/* Text Hierarchy: Title, Subtitle, Details */}
          <h2 
            className="text-4xl font-black mb-4 tracking-widest uppercase flex flex-col items-center justify-center"
            style={{ fontFamily: "'Rajdhani', sans-serif" }}
          >
            <span className={`${steps[step].color} ${steps[step].glowColor}`}>{steps[step].titleHighlight}</span>
            <span className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{steps[step].titleRest}</span>
          </h2>
          
          <p className="text-[#F0F0F6] text-lg leading-relaxed mb-2 font-semibold">
            {steps[step].subtitle}
          </p>
          
          <p className="text-[#606070] text-sm font-medium">
            {steps[step].details}
          </p>

        </motion.div>
      </AnimatePresence>

      {/* Progress Dots & Buttons */}
      <div className="w-full max-w-sm flex flex-col items-center gap-8 mt-auto absolute bottom-12 z-10">
        <div className="flex gap-3">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-10 bg-[#cccc00] shadow-[0_0_10px_rgba(204,204,0,0.5)]' : 'w-3 bg-white/10'
              }`}
            />
          ))}
        </div>

        {step === steps.length - 1 ? (
          <button
            onClick={nextStep}
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl font-black text-lg uppercase tracking-widest flex items-center justify-center gap-2 transition-all bg-[#cccc00] text-black shadow-[0_0_20px_rgba(204,204,0,0.3)] hover:shadow-[0_0_35px_rgba(204,204,0,0.6)] hover:-translate-y-1"
            style={{ fontFamily: "'Rajdhani', sans-serif" }}
          >
            {isSubmitting ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              >
                <Zap size={24} />
              </motion.div>
            ) : (
              <>
                ENTRAR NA ARENA <Check size={24} strokeWidth={3} />
              </>
            )}
          </button>
        ) : (
          <div className="w-full py-4 flex items-center justify-center gap-2 text-[#cccc00] opacity-80 animate-pulse">
            <span className="text-sm font-bold uppercase tracking-[0.3em]">Deslize</span>
            <ArrowRight size={16} />
          </div>
        )}
      </div>
    </div>
  );
}
