'use client';

import { MAX_DAILY_POINTS } from '@/lib/activities';

interface DailyProgressProps {
  pointsToday: number;
}

export default function DailyProgress({ pointsToday }: DailyProgressProps) {
  const capped = Math.min(pointsToday, MAX_DAILY_POINTS);
  const percentage = (capped / MAX_DAILY_POINTS) * 100;
  const remaining = MAX_DAILY_POINTS - capped;
  const isFull = capped >= MAX_DAILY_POINTS;

  return (
    <div className="card-base p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isFull ? 'bg-[#FFB800] animate-pulse-neon' : 'bg-[#00FF87] animate-pulse-neon'}`} />
          <p className="text-xs font-bold text-[#A0A0B8] uppercase tracking-wider">
            Pontos hoje
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-lg font-black ${isFull ? 'text-[#FFB800]' : 'text-[#00FF87]'}`}>
            {capped}
          </span>
          <span className="text-sm font-semibold text-[#2A2A3A]">/</span>
          <span className="text-sm font-semibold text-[#606070]">{MAX_DAILY_POINTS}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 rounded-full bg-[#111118] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isFull
              ? 'bg-gradient-to-r from-[#FFB800] to-[#FF8800]'
              : 'bg-gradient-to-r from-[#00FF87] to-[#00C96A]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Dots indicator */}
      <div className="flex gap-2">
        {Array.from({ length: MAX_DAILY_POINTS }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
              i < capped
                ? isFull
                  ? 'bg-[#FFB800]'
                  : 'bg-[#00FF87]'
                : 'bg-[#2A2A3A]'
            }`}
          />
        ))}
      </div>

      {/* Feedback */}
      <p className="text-xs text-center">
        {isFull ? (
          <span className="text-[#FFB800] font-semibold">
            🔥 Limite diário atingido! Volte amanhã.
          </span>
        ) : (
          <span className="text-[#606070]">
            Você ainda pode registrar{' '}
            <span className="text-[#00FF87] font-bold">{remaining}</span>
            {' '}{remaining === 1 ? 'ponto' : 'pontos'} hoje
          </span>
        )}
      </p>
    </div>
  );
}
