'use client';

import { ActivityDefinition } from '@/types/fitness';

interface ActivityCardProps {
  activity: ActivityDefinition;
  selected: boolean;
  onSelect: (activity: ActivityDefinition) => void;
}

export default function ActivityCard({ activity, selected, onSelect }: ActivityCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(activity)}
      className={`
        relative flex flex-col items-center gap-2 p-4 rounded-xl w-full text-left
        transition-all duration-200 cursor-pointer select-none
        ${selected ? 'card-selected' : 'glass-card hover:border-[#3A3A4A]'}
      `}
    >
      {/* Neon corner accent when selected */}
      {selected && (
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#00FF87] shadow-[0_0_10px_rgba(0,255,135,0.5)]" />
      )}

      {/* Icon */}
      <div className={`p-2 rounded-full mb-1 transition-colors duration-200 ${selected ? 'bg-[#00FF87]/20 text-[#00FF87]' : 'bg-[#1A1A24] text-[#A0A0B8]'}`}>
        <activity.icon size={28} strokeWidth={selected ? 2.5 : 2} />
      </div>

      {/* Name */}
      <span
        className={`text-xs font-semibold text-center leading-tight transition-colors duration-200 ${
          selected ? 'text-[#00FF87]' : 'text-[#F0F0F6]'
        }`}
      >
        {activity.name}
      </span>

      {/* Rule badge */}
      <span
        className={`text-[10px] font-medium transition-colors duration-200 ${
          selected ? 'text-[#00C96A]' : 'text-[#606070]'
        }`}
      >
        {activity.description}
      </span>
    </button>
  );
}
