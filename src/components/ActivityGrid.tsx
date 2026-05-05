'use client';

import { ActivityDefinition } from '@/types/fitness';
import { ACTIVITIES } from '@/lib/activities';
import ActivityCard from './ActivityCard';

interface ActivityGridProps {
  selected: ActivityDefinition | null;
  onSelect: (activity: ActivityDefinition) => void;
}

export default function ActivityGrid({ selected, onSelect }: ActivityGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {ACTIVITIES.map((activity) => (
        <ActivityCard
          key={activity.id}
          activity={activity}
          selected={selected?.id === activity.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
