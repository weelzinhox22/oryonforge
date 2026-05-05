'use client';

import { Trophy, Activity, CalendarDays, Flame, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

interface ProfileData {
  username: string;
  created_at: string;
  totalPoints: number;
  totalActivities: number;
  ranking: number | string;
  history: any[];
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
}

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const diffInDays = Math.floor(diffInSeconds / (60 * 60 * 24));
  
  if (diffInDays === 0) return 'Hoje';
  if (diffInDays === 1) return 'Ontem';
  return `${diffInDays} dias atrás`;
}

export default function PerfilPage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setIsLoading(false);
        return;
      }
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
        
      if (!profile) {
        setIsLoading(false);
        return;
      }
      
      const { data: myLogs } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
        
      const totalPoints = myLogs ? myLogs.reduce((acc, log) => acc + (log.points_earned || 0), 0) : 0;
      const totalActivities = myLogs ? myLogs.length : 0;
      const history = myLogs ? myLogs.slice(0, 10) : [];
      
      let ranking: number | string = '-';
      const { data: membership } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', session.user.id)
        .single();
        
      if (membership) {
        const { data: allGroupLogs } = await supabase
          .from('activity_logs')
          .select('user_id, points_earned')
          .eq('group_id', membership.group_id);
          
        if (allGroupLogs) {
          const userPoints: Record<string, number> = {};
          allGroupLogs.forEach(log => {
            userPoints[log.user_id] = (userPoints[log.user_id] || 0) + log.points_earned;
          });
          
          const sortedUsers = Object.entries(userPoints).sort((a, b) => b[1] - a[1]);
          const rankIndex = sortedUsers.findIndex(([id]) => id === session.user.id);
          if (rankIndex !== -1) {
            ranking = `${rankIndex + 1}º`;
          } else {
            ranking = `${sortedUsers.length + 1}º`;
          }
        }
      }

      setData({
        username: profile.username || 'Atleta Oryon',
        created_at: profile.created_at,
        totalPoints,
        totalActivities,
        ranking,
        history
      });
      setIsLoading(false);
    };

    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#cccc00]" size={40} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col pb-24 px-4 pt-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full glass-card border border-[#cccc00]/30 flex items-center justify-center mb-4 relative shadow-[0_0_20px_rgba(204,204,0,0.15)]">
          <span className="text-3xl">👤</span>
          <div className="absolute -bottom-2 bg-[#cccc00] text-[#0A0A0F] text-xs font-black px-3 py-1 rounded-full shadow-[0_0_10px_rgba(204,204,0,0.4)]">
            Nvl {Math.floor(data.totalPoints / 20) + 1}
          </div>
        </div>
        <h1 className="text-2xl font-black text-[#F0F0F6]">{data.username}</h1>
        <p className="text-sm text-[#A0A0B8] capitalize">Membro desde {formatDate(data.created_at)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center border-[#cccc00]/10">
          <Trophy className="text-[#cccc00] mb-2" size={24} />
          <span className="text-2xl font-black text-[#F0F0F6]">{data.totalPoints}</span>
          <span className="text-[10px] text-[#606070] uppercase font-bold">Pontos Totais</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center border-[#cccc00]/10">
          <Flame className="text-[#FFB800] mb-2" size={24} />
          <span className="text-2xl font-black text-[#F0F0F6]">{Math.floor(data.totalActivities / 2)}</span>
          <span className="text-[10px] text-[#606070] uppercase font-bold">Dias Seguidos</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center border-[#cccc00]/10">
          <Activity className="text-[#4488FF] mb-2" size={24} />
          <span className="text-2xl font-black text-[#F0F0F6]">{data.totalActivities}</span>
          <span className="text-[10px] text-[#606070] uppercase font-bold">Atividades</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center border-[#cccc00]/10">
          <CalendarDays className="text-[#FF4466] mb-2" size={24} />
          <span className="text-2xl font-black text-[#F0F0F6]">{data.ranking}</span>
          <span className="text-[10px] text-[#606070] uppercase font-bold">Ranking Atual</span>
        </div>
      </div>

      <h2 className="text-sm font-bold text-[#F0F0F6] uppercase tracking-wider mb-4 px-2">
        Histórico Recente
      </h2>
      <div className="flex flex-col gap-3">
        {data.history.length === 0 ? (
          <div className="glass-card p-6 rounded-xl flex justify-center items-center">
            <span className="text-[#A0A0B8] text-sm">Nenhuma atividade registrada.</span>
          </div>
        ) : (
          data.history.map((item, idx) => (
            <div key={idx} className="glass-card p-4 rounded-xl flex items-center justify-between border-[#cccc00]/5">
              <div className="flex flex-col">
                <span className="font-bold text-[#F0F0F6]">{item.activity_type}</span>
                <span className="text-xs text-[#A0A0B8]">{formatRelativeTime(item.created_at)}</span>
              </div>
              <span className="font-black text-[#cccc00]">+{item.points_earned} pt</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
