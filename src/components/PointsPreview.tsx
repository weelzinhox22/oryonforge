'use client';

import { useEffect, useRef } from 'react';

interface PointsPreviewProps {
  points: number;
  pointsToday: number;
  maxPoints: number;
}

export default function PointsPreview({ points, pointsToday, maxPoints }: PointsPreviewProps) {
  const prevPoints = useRef(points);

  useEffect(() => {
    prevPoints.current = points;
  }, [points]);

  const afterSubmit = Math.min(pointsToday + points, maxPoints);
  const overflow = pointsToday + points > maxPoints;

  if (points === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-5 gap-2">
        <div className="w-16 h-16 rounded-2xl bg-[#1A1A24] border border-[#2A2A3A] flex items-center justify-center">
          <span className="text-2xl font-black text-[#2A2A3A]">+?</span>
        </div>
        <p className="text-xs text-[#606070]">Preencha a duração para calcular</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      {/* Points badge */}
      <div
        key={points} // re-trigger animation on change
        className="relative animate-count-in"
      >
        <div className="w-20 h-20 rounded-2xl bg-[#00FF8715] border-2 border-[#00FF87] glow-neon flex items-center justify-center">
          <div className="text-center">
            <span className="text-3xl font-black text-[#00FF87] glow-text-neon leading-none">
              +{points}
            </span>
            <p className="text-[10px] font-semibold text-[#00C96A] uppercase tracking-wider">
              {points === 1 ? 'ponto' : 'pontos'}
            </p>
          </div>
        </div>

        {/* Pulse ring */}
        <div className="absolute inset-0 rounded-2xl border-2 border-[#00FF87] animate-pulse-neon opacity-40 -z-10" />
      </div>

      {/* After submit preview */}
      <div className="text-center">
        <p className="text-xs text-[#A0A0B8]">
          Seu dia passará de{' '}
          <span className="font-bold text-[#F0F0F6]">{pointsToday}</span>
          {' '}para{' '}
          <span className={`font-bold ${overflow ? 'text-[#FFB800]' : 'text-[#00FF87]'}`}>
            {afterSubmit}
          </span>
          {' '}de {maxPoints} pontos
        </p>
        {overflow && (
          <p className="text-[10px] text-[#FFB800] mt-1 font-medium">
            ⚠ Limite diário atingido — pontos excedentes serão descartados
          </p>
        )}
      </div>
    </div>
  );
}
