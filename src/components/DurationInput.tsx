'use client';

import { ActivityDefinition } from '@/types/fitness';

interface DurationInputProps {
  activity: ActivityDefinition;
  hours: number;
  minutes: number;
  distanceKm: number;
  onHoursChange: (v: number) => void;
  onMinutesChange: (v: number) => void;
  onDistanceChange: (v: number) => void;
}

export default function DurationInput({
  activity,
  hours,
  minutes,
  distanceKm,
  onHoursChange,
  onMinutesChange,
  onDistanceChange,
}: DurationInputProps) {
  const isTime = activity.metric === 'time';

  return (
    <div className="flex flex-col gap-3">
      {/* Rule badge */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-[#2A2A3A]" />
        <span className="text-xs font-semibold text-[#00FF87] px-3 py-1 rounded-full bg-[#00FF8715] border border-[#00FF8730]">
          {isTime
            ? `Mínimo ${activity.minutesPerPoint} min = 1 ponto`
            : `Mínimo ${activity.kmPerPoint} km = 1 ponto`}
        </span>
        <div className="flex-1 h-px bg-[#2A2A3A]" />
      </div>

      {isTime ? (
        /* TIME INPUT — HH:MM */
        <div>
          <p className="text-xs font-semibold text-[#A0A0B8] mb-2 uppercase tracking-wider">
            Duração
          </p>
          <div className="flex items-center gap-3">
            {/* Hours */}
            <div className="flex-1">
              <label className="text-[10px] text-[#606070] uppercase tracking-wider block mb-1">
                Horas
              </label>
              <input
                id="hours-input"
                type="number"
                min={0}
                max={23}
                value={hours === 0 ? '' : hours}
                onChange={(e) => onHoursChange(Math.max(0, parseInt(e.target.value) || 0))}
                placeholder="0"
                className="input-base w-full px-4 py-3 text-xl font-bold text-center"
              />
            </div>

            <span className="text-2xl font-bold text-[#2A2A3A] mt-5">:</span>

            {/* Minutes */}
            <div className="flex-1">
              <label className="text-[10px] text-[#606070] uppercase tracking-wider block mb-1">
                Minutos
              </label>
              <input
                id="minutes-input"
                type="number"
                min={0}
                max={59}
                value={minutes === 0 ? '' : minutes}
                onChange={(e) =>
                  onMinutesChange(Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))
                }
                placeholder="00"
                className="input-base w-full px-4 py-3 text-xl font-bold text-center"
              />
            </div>
          </div>
          <p className="text-xs text-[#606070] mt-1.5 text-center">
            Total: {String(hours).padStart(2, '0')}h {String(minutes).padStart(2, '0')}min
          </p>
        </div>
      ) : (
        /* DISTANCE INPUT */
        <div>
          <p className="text-xs font-semibold text-[#A0A0B8] mb-2 uppercase tracking-wider">
            Distância percorrida
          </p>
          <div className="relative">
            <input
              id="distance-input"
              type="number"
              min={0}
              step={0.1}
              value={distanceKm === 0 ? '' : distanceKm}
              onChange={(e) =>
                onDistanceChange(Math.max(0, parseFloat(e.target.value) || 0))
              }
              placeholder="0.0"
              className="input-base w-full px-4 py-3 text-xl font-bold pr-16"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#606070]">
              km
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
