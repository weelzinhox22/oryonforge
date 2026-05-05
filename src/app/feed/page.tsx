'use client';

import { Dumbbell, Activity, Timer, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

interface FeedItem {
  id: string;
  activity_type: string;
  duration_minutes: number;
  points_earned: number;
  created_at: string;
  profiles: {
    username: string;
  };
}

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Agora mesmo';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} min atrás`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h atrás`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'Ontem';
  return `${diffInDays} dias atrás`;
}

export default function FeedPage() {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchFeed = async () => {
      setIsLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setIsLoading(false);
        return;
      }
      
      const { data: membership } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', session.user.id)
        .single();
        
      if (!membership) {
        setIsLoading(false);
        return;
      }

      const { data: logs } = await supabase
        .from('activity_logs')
        .select('id, activity_type, duration_minutes, points_earned, created_at, profiles(username)')
        .eq('group_id', membership.group_id)
        .order('created_at', { ascending: false })
        .limit(30);

      if (logs) {
        setFeedItems(logs as unknown as FeedItem[]);
      }
      setIsLoading(false);
    };

    fetchFeed();
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col pb-24 px-4 pt-8">
      <h1 className="text-2xl font-black text-[#F0F0F6] mb-6 tracking-wider">FEED DE ATIVIDADES</h1>
      
      {isLoading ? (
        <div className="flex-1 flex justify-center items-center">
          <Loader2 className="animate-spin text-[#cccc00]" size={32} />
        </div>
      ) : feedItems.length === 0 ? (
        <div className="flex-1 flex justify-center items-center">
          <p className="text-[#A0A0B8]">Nenhuma atividade registrada no grupo ainda.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {feedItems.map((item) => (
            <div key={item.id} className="glass-card p-4 rounded-xl flex flex-col gap-3 border-[#cccc00]/10 shadow-[0_0_15px_rgba(204,204,0,0.02)]">
              <div className="flex justify-between items-center border-b border-[#2A2A3A] pb-3">
                <span className="font-bold text-[#F0F0F6]">{item.profiles?.username || 'Atleta'}</span>
                <span className="text-xs text-[#606070]">{formatRelativeTime(item.created_at)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#cccc00]/10 border border-[#cccc00]/20 flex items-center justify-center">
                    <Activity size={20} className="text-[#cccc00]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#A0A0B8]">fez {item.activity_type}</p>
                    <p className="text-xs text-[#606070]">{item.duration_minutes} min</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="text-lg font-black text-[#cccc00]">+{item.points_earned} pt</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#1E1E2A]">
                <button className="text-xs font-bold text-[#606070] hover:text-[#cccc00] transition-colors flex items-center gap-1">
                  🔥 Dar moral
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
