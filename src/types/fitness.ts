// ============================================
// ORYON FORGE — TypeScript Types
// ============================================

export type ActivityMetric = 'time' | 'distance';

export interface ActivityDefinition {
  id: string;
  name: string;
  icon: React.ElementType;
  metric: ActivityMetric;
  /** Minutes required per point (if metric === 'time') */
  minutesPerPoint?: number;
  /** Km required per point (if metric === 'distance') */
  kmPerPoint?: number;
  description: string;
}

export interface DailyProgress {
  pointsToday: number;
  maxPoints: number;
}

export interface ActivityFormState {
  selectedActivity: ActivityDefinition | null;
  hours: number;
  minutes: number;
  distanceKm: number;
  proofFile: File | null;
  proofPreviewUrl: string | null;
  calculatedPoints: number;
}

// ============================================
// SUPABASE / DB TYPES
// ============================================

export type GroupRole = 'admin' | 'manager' | 'member';

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  admin_id: string;
  period_days: number;
  start_date: string | null;
  end_date: string | null;
  invite_code: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: GroupRole;
  joined_at: string;
}

export interface GroupInvite {
  id: string;
  group_id: string;
  invited_by: string;
  email: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  group_id: string;
  activity_type: string;
  duration_minutes: number | null;
  distance_km: number | null;
  points: number;
  proof_url: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface DailyPointsView {
  user_id: string;
  group_id: string;
  date: string;
  total_points: number;
}
