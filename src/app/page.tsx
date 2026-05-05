'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Zap, Trophy, Users, Plus, Dumbbell, Loader2, ArrowRight, Key, ShieldPlus, Hash, Calendar } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { createClient } from '@/lib/supabase/client';
import { Session } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'framer-motion';

import Toast from '@/components/Toast';
import Onboarding from '@/components/Onboarding';

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Toast State
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'error' as 'error' | 'success' });

  // Real user data
  const [userProfile, setUserProfile] = useState<{ id: string, username: string } | null>(null);
  const [userGroups, setUserGroups] = useState<any[]>([]);

  // Group UI states
  const [joinCode, setJoinCode] = useState('');
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDays, setNewGroupDays] = useState('30');
  const [newGroupEndDate, setNewGroupEndDate] = useState('');
  const [newGroupRules, setNewGroupRules] = useState('');
  const [newGroupIsPrivate, setNewGroupIsPrivate] = useState(false);
  const [activityConfig, setActivityConfig] = useState({
    academia: 1, corrida: 1, ciclismo: 1, natação: 1, caminhada: 1, yoga: 1, 
    crossfit: 1, lutas: 1, tênis: 1, futebol: 1, basquete: 1, outros: 1
  });
  const [inviteCode, setInviteCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Dashboard Data
  const [ranking, setRanking] = useState<{ username: string, points: number }[]>([]);
  const [highlight, setHighlight] = useState<{ username: string, points: number, type: string } | null>(null);
  const [dailyPoints, setDailyPoints] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  const [hasConfirmedGroup, setHasConfirmedGroup] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    // Check active sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchUserData(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchUserData(session.user.id);
      } else {
        setIsLoading(false);
        setUserProfile(null);
        setUserGroups([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Check if redirected with onboarding request
    const params = new URLSearchParams(window.location.search);
    if (params.get('onboarding') === 'true') {
      setShowOnboarding(true);
      // Clean up URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    if (session && !isLoading) {
      const timer = setTimeout(() => {
        setIsMinimized(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [session, isLoading]);

  const fetchUserData = async (userId: string) => {
    setIsLoading(true);
    try {
      // Fetch Profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setUserProfile(profileData);
      }

      // Fetch Groups
      const { data: groupsData } = await supabase
        .from('group_members')
        .select(`
          group_id,
          role,
          groups (*)
        `)
        .eq('user_id', userId);

      setUserGroups(groupsData || []);
      
      if (groupsData && groupsData.length > 0) {
        // Se houver apenas um grupo, já podemos selecioná-lo automaticamente ou manter nulo para escolha
        if (groupsData.length === 1 && selectedGroupIndex === null) {
          setSelectedGroupIndex(0);
          setHasConfirmedGroup(true);
        }

        const activeIdx = selectedGroupIndex !== null ? selectedGroupIndex : 0;
        setIsAdmin(groupsData[activeIdx].role === 'admin');

        // Fetch Activity for Ranking
        const groupId = groupsData[activeIdx].group_id;
        const { data: logsData } = await supabase
          .from('activity_logs')
          .select(`
            user_id,
            points,
            activity_type,
            created_at,
            profiles (username)
          `)
          .eq('group_id', groupId);

        if (logsData) {
          // Calculate rankings
          const scores: Record<string, { username: string, points: number }> = {};
          let myTodayPoints = 0;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          logsData.forEach(log => {
            const userName = (log.profiles as any)?.username || 'Desconhecido';
            if (!scores[log.user_id]) {
              scores[log.user_id] = { username: userName, points: 0 };
            }
            scores[log.user_id].points += log.points;

            // Daily points for current user
            const logDate = new Date(log.created_at);
            if (log.user_id === userId && logDate >= today) {
              myTodayPoints += log.points;
            }
          });

          setDailyPoints(myTodayPoints);
          
          const sortedRanking = Object.values(scores).sort((a, b) => b.points - a.points);
          setRanking(sortedRanking);

          // Highlight
          if (logsData.length > 0) {
            const lastLog = logsData[logsData.length - 1];
            setHighlight({
              username: (lastLog.profiles as any)?.username || 'Desconhecido',
              points: lastLog.points,
              type: lastLog.activity_type
            });
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!joinCode.trim()) return;
    setIsJoining(true);
    try {
      const { error } = await supabase.rpc('join_group_by_code', { invite_code_param: joinCode.trim().toUpperCase() });
      if (error) throw error;
      setToast({ isVisible: true, message: 'Sucesso! Você entrou no desafio.', type: 'success' });
      if (session) fetchUserData(session.user.id);
    } catch (err: any) {
      setToast({ isVisible: true, message: err.message || 'Código inválido ou erro.', type: 'error' });
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    setIsCreating(true);
    const days = parseInt(newGroupDays) || 30;

    try {
      const { data: groupId, error } = await supabase.rpc('create_group', { 
        group_name: newGroupName.trim(), 
        group_description: 'Arena criada por ' + userProfile?.username, 
        group_period_days: days,
        group_rules: newGroupRules,
        group_is_private: newGroupIsPrivate,
        group_activity_config: activityConfig
      });
      if (error) throw error;
      setToast({ isVisible: true, message: 'Desafio criado com sucesso!', type: 'success' });
      
      // Force refresh data
      if (session) {
        await fetchUserData(session.user.id);
      }
    } catch (err: any) {
      console.error('Error creating group:', err);
      setToast({ isVisible: true, message: err.message || 'Erro ao criar desafio.', type: 'error' });
    } finally {
      setIsCreating(false);
      setShowCreateForm(false);
      setNewGroupName('');
    }
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    if (session) {
      fetchUserData(session.user.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-[#cccc00]" size={40} />
      </div>
    );
  }

  // 0. TELA DE ONBOARDING
  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} isSubmitting={isSubmitting} />;
  }

  // 1. TELA DE PRIMEIRO ACESSO (NÃO LOGADO)
  if (!session) {
    return (
      <>
        <div className="min-h-screen bg-black flex flex-col items-center justify-start px-6 pt-4 pb-8 relative overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-[280px] mb-2 z-10"
          >
            <img
              src="/imginicial.webp"
              alt="Oryon Arena"
              className="w-full h-auto drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] rounded-2xl"
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="z-10 mb-4 text-center"
            style={{ fontFamily: "'Rajdhani', sans-serif" }}
          >
            <h2 className="text-xl tracking-[0.2em] text-[#F0F0F6] uppercase leading-relaxed">
              Treine. Pontue.<br />
              <span className="text-3xl font-black text-[#cccc00] block mt-1">Supere.</span>
            </h2>
            <p className="text-sm text-[#606070] mt-4 font-medium tracking-wide max-w-[280px] mx-auto">
              Registre seus treinos, ganhe pontos e dispute com seus amigos.
            </p>
          </motion.div>

          <div className="z-10 w-full max-w-sm flex flex-col items-center">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col items-center">
                <div className="w-full h-4 mb-4" />

                <div className="flex flex-col gap-4 w-full">
                  <button 
                    onClick={() => router.push('/signup')}
                    className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest bg-[#cccc00] text-black shadow-[0_0_25px_rgba(204,204,0,0.4)] hover:shadow-[0_0_35px_rgba(204,204,0,0.6)] transition-all active:scale-[0.98] relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    Criar Conta
                  </button>
                  <button 
                    onClick={() => router.push('/login')}
                    className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest glass-panel border border-white/10 text-[#F0F0F6] hover:bg-white/10 hover:border-white/20 transition-all active:scale-[0.98]"
                  >
                    Já tenho uma conta
                  </button>
                </div>
              </motion.div>
          </div>
        </div>

        <Toast
          isVisible={toast.isVisible}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, isVisible: false })}
        />
      </>
    );
  }

  // 2. TELA: LOGADO MAS SEM GRUPO
  if (userGroups.length === 0) {
    return (
      <div className="min-h-screen bg-[#000000] relative overflow-hidden flex flex-col items-center justify-center px-6 pb-12">
      {/* Background Linear SVGs */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg className="absolute top-10 -left-10 w-64 h-64 text-[#cccc00]" viewBox="0 0 200 200" fill="none">
          <path d="M0 100L50 13.4H150L200 100L150 186.6H50L0 100Z" stroke="currentColor" strokeWidth="1" />
          <path d="M10 100L55 22H145L190 100L145 178H55L10 100Z" stroke="currentColor" strokeWidth="0.5" />
        </svg>
        <svg className="absolute top-20 -right-20 w-80 h-80 text-[#cccc00]" viewBox="0 0 200 200" fill="none">
          <path d="M0 100L50 13.4H150L200 100L150 186.6H50L0 100Z" stroke="currentColor" strokeWidth="1" />
          <path d="M20 100L60 30H140L180 100L140 170H60L20 100Z" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="w-full max-w-md mx-auto flex flex-col items-center z-10">
        {/* Top Logo */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4"
        >
          <img src="/oryonforgeico.png" alt="Oryon Forge" className="w-16 h-16 object-contain drop-shadow-[0_0_15px_rgba(204,204,0,0.5)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl font-black text-white mb-0 uppercase tracking-tighter leading-none">
            Bem-vindo,<br />
            <span className="text-[#cccc00] italic">{userProfile?.username}!</span>
          </h1>
          <p className="text-[10px] text-[#A0A0B8] mt-2 leading-relaxed">
            Você ainda não está participando<br /> de nenhum <span className="text-[#cccc00] font-bold">desafio</span>.
          </p>
        </motion.div>

        {!showCreateForm ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full"
          >
            {/* Enter Group Card */}
            <div className="glass-card p-6 rounded-[1.5rem] flex flex-col items-center text-center border-2 border-[#cccc00]/30 shadow-[0_0_30px_rgba(204,204,0,0.1)] relative overflow-hidden mb-6">
              <div className="w-12 h-12 rounded-full border-2 border-[#cccc00]/50 flex items-center justify-center mb-4 relative z-10 shadow-[0_0_20px_rgba(204,204,0,0.4)]">
                <div className="absolute inset-0 rounded-full bg-[#cccc00]/10 blur-sm"></div>
                <Key size={24} className="text-[#cccc00] relative z-20" />
              </div>

              <h2 className="text-lg font-black text-white mb-1 uppercase tracking-wide">Entrar em um Grupo</h2>
              <p className="text-[10px] text-[#A0A0B8] mb-6 px-4 leading-tight">
                Use o código de convite enviado por um amigo.
              </p>

              <div className="w-full flex flex-col gap-3">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#606070]">
                    <Hash size={18} />
                  </div>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="CÓDIGO (EX: A1B2C3)"
                    className="w-full bg-[#0A0A0F] border border-white/5 rounded-xl pl-10 pr-4 py-4 text-white focus:border-[#cccc00]/50 outline-none transition-all text-xs font-bold tracking-widest"
                  />
                </div>
                
                <button 
                  onClick={handleJoinGroup}
                  disabled={isJoining || !joinCode}
                  className="w-full py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] bg-[#cccc00] text-[#000000] shadow-[0_6px_15px_rgba(204,204,0,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {isJoining ? <Loader2 className="animate-spin" size={18} /> : 'INSERIR CÓDIGO'}
                </button>
              </div>
            </div>

            {/* Separator */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-[#cccc00]/30"></div>
              <span className="text-[10px] font-black text-[#cccc00] uppercase tracking-[0.3em]">OU</span>
              <div className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-[#cccc00]/30"></div>
            </div>

            {/* Create Group Button */}
            <button 
              onClick={() => setShowCreateForm(true)}
              className="w-full py-4 px-6 rounded-xl border-2 border-[#cccc00]/40 flex items-center justify-between bg-black/40 hover:bg-[#cccc00]/5 transition-all group"
            >
              <div className="flex items-center gap-4">
                <Trophy size={20} className="text-[#cccc00]" />
                <span className="text-xs font-black text-white uppercase tracking-wider">Criar um novo Desafio</span>
              </div>
              <Plus size={18} className="text-[#cccc00] group-hover:rotate-90 transition-transform" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full"
          >
            <div className="glass-card p-6 rounded-[1.5rem] flex flex-col items-center text-center border-2 border-[#cccc00]/30 shadow-[0_0_30px_rgba(204,204,0,0.1)] mb-6">
              <div className="w-12 h-12 rounded-full border-2 border-[#cccc00]/50 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(204,204,0,0.4)]">
                <ShieldPlus size={24} className="text-[#cccc00]" />
              </div>
              <h2 className="text-lg font-black text-white mb-1 uppercase tracking-wide">Novo Desafio</h2>
              <p className="text-[10px] text-[#A0A0B8] mb-6 leading-tight">Dê um nome impactante para a sua arena.</p>
              
              <div className="w-full flex flex-col gap-3">
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="NOME DO DESAFIO" 
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-[#cccc00]/50 outline-none transition-all text-center font-black uppercase tracking-[0.2em] text-[10px]"
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* INPUT DE DIAS */}
                    <div className="relative group">
                      <input 
                        type="number" 
                        placeholder="DIAS" 
                        value={newGroupDays}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewGroupDays(val);
                          if (val) {
                            const date = new Date();
                            date.setDate(date.getDate() + parseInt(val));
                            setNewGroupEndDate(date.toISOString().split('T')[0]);
                          }
                        }}
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-[#cccc00]/50 outline-none transition-all text-center font-black uppercase tracking-[0.2em] text-[10px]"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[7px] font-black text-[#cccc00] opacity-40">DIAS</span>
                    </div>

                    {/* INPUT DE DATA */}
                    <div className="relative group">
                      <div className={`w-full h-full bg-black/40 border ${newGroupEndDate ? 'border-[#cccc00]/30' : 'border-white/5'} rounded-2xl px-4 flex items-center justify-between transition-all group-focus-within:border-[#cccc00]/50 min-h-[60px]`}>
                        <span className={`text-[9px] font-black uppercase tracking-[0.15em] ${newGroupEndDate ? 'text-white' : 'text-[#404050]'}`}>
                          {newGroupEndDate ? new Date(newGroupEndDate).toLocaleDateString('pt-BR') : 'DATA'}
                        </span>
                        <div className="relative w-5 h-5 flex items-center justify-center">
                          <Calendar size={14} className="text-[#cccc00] opacity-50" />
                          <input 
                            type="date" 
                            value={newGroupEndDate}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewGroupEndDate(val);
                              if (val) {
                                const start = new Date();
                                const end = new Date(val);
                                const diffTime = Math.abs(end.getTime() - start.getTime());
                                const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                setNewGroupDays(days.toString());
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer [color-scheme:dark]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CONFIGURAÇÃO DE PONTOS (MODERN GRID) */}
                  <div className="p-6 glass-panel rounded-[2rem] border-white/5">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-[9px] font-black text-[#cccc00] uppercase tracking-[0.2em]">Pesos das Atividades</p>
                      <Trophy size={14} className="text-[#cccc00]/30" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {Object.keys(activityConfig).map((key) => (
                        <div key={key} className="flex flex-col gap-2 p-3 bg-black/20 rounded-xl border border-white/5">
                          <label className="text-[7px] font-black text-[#404050] uppercase tracking-widest truncate">{key}</label>
                          <input 
                            type="number" 
                            value={activityConfig[key as keyof typeof activityConfig]}
                            onChange={(e) => setActivityConfig({...activityConfig, [key]: parseInt(e.target.value) || 0})}
                            className="bg-transparent border-none text-white text-[10px] font-black focus:text-[#cccc00] outline-none text-center"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <textarea 
                        placeholder="DESCREVA AS REGRAS DA ARENA..." 
                        value={newGroupRules}
                        onChange={(e) => setNewGroupRules(e.target.value)}
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-[#cccc00]/50 outline-none transition-all text-[10px] font-bold uppercase tracking-wider resize-none h-24 placeholder:text-[#404050]"
                      />
                    </div>

                    <div className="flex items-center justify-between px-4 py-4 bg-black/40 rounded-2xl border border-white/5">
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-black text-white uppercase tracking-widest">Arena Privada?</span>
                        <span className="text-[7px] font-bold text-[#404050] uppercase tracking-widest">Apenas convidados com código podem entrar</span>
                      </div>
                      <button 
                        onClick={() => setNewGroupIsPrivate(!newGroupIsPrivate)}
                        className={`w-10 h-5 rounded-full transition-all relative ${newGroupIsPrivate ? 'bg-[#cccc00]' : 'bg-white/10'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 rounded-full transition-all ${newGroupIsPrivate ? 'left-6 bg-black' : 'left-1 bg-white/40'}`} />
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={handleCreateGroup}
                    disabled={isCreating || !newGroupName}
                    className="w-full bg-[#cccc00] text-black h-14 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-[0_10px_20px_rgba(204,204,0,0.15)] disabled:opacity-30 group relative overflow-hidden mt-2"
                  >
                    <span className="relative z-10">{isCreating ? 'PROCESSANDO...' : 'FUNDAR ARENA'}</span>
                    <motion.div 
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 bg-white/20 skew-x-12 translate-x-[-100%]"
                    />
                  </button>
                <button 
                  onClick={() => setShowCreateForm(false)}
                  className="w-full py-2 mt-1 rounded-xl font-bold text-[10px] text-[#606070] hover:text-white transition-colors uppercase tracking-widest"
                >
                  Voltar
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
        <Toast
          isVisible={toast.isVisible}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, isVisible: false })}
        />
      </div>
    </div>
    );
  }

  // 3. SELEÇÃO DE GRUPO (SE TIVER MÚLTIPLOS E NÃO CONFIRMOU)
  if (userGroups.length > 0 && !hasConfirmedGroup) {
    return (
      <div className="min-h-screen bg-black flex flex-col p-6 pt-20">
        <header className="mb-12 text-center">
          <img src="/oryonforgevertical.webp" alt="Oryon Forge" className="h-16 mx-auto mb-6" />
          <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Escolha sua <span className="text-[#cccc00]">Arena</span></h2>
          <p className="text-[10px] text-[#A0A0B8] uppercase font-bold tracking-[0.2em] mt-2">Selecione o desafio que deseja visualizar agora</p>
        </header>

        <div className="space-y-4 mb-12">
          <p className="text-[10px] font-black text-[#606070] uppercase tracking-[0.3em] px-2 mb-4">Suas Arenas Ativas</p>
          {userGroups.map((ug: any, i: number) => (
            <motion.button
              key={ug.group_id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => {
                setSelectedGroupIndex(i);
                setHasConfirmedGroup(true);
                fetchUserData(session!.user.id);
              }}
              className="w-full glass-card p-6 rounded-[2rem] border-white/5 flex items-center justify-between group hover:border-[#cccc00]/30 transition-all text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#cccc00]/10 flex items-center justify-center border border-[#cccc00]/20 group-hover:scale-110 transition-transform">
                  <Trophy size={22} className="text-[#cccc00]" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">{ug.groups.name}</h3>
                  <p className="text-[9px] text-[#606070] font-bold uppercase tracking-widest mt-1">Cargo: {ug.role === 'admin' ? 'Mestre' : 'Atleta'}</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-[#606070] group-hover:text-[#cccc00] group-hover:translate-x-1 transition-all" />
            </motion.button>
          ))}
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-black text-[#606070] uppercase tracking-[0.3em] px-2 mb-4">Novos Horizontes</p>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => {
                setUserGroups([]);
                setShowJoinForm(true);
                setShowCreateForm(false);
              }}
              className="glass-card p-6 rounded-[2rem] border-white/5 flex flex-col items-center gap-3 group hover:border-[#cccc00]/30 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-[#cccc00] group-hover:text-black transition-all">
                <Key size={20} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Entrar</span>
            </button>

            <button 
              onClick={() => {
                setUserGroups([]);
                setShowJoinForm(false);
                setShowCreateForm(true);
              }}
              className="glass-card p-6 rounded-[2rem] border-white/5 flex flex-col items-center gap-3 group hover:border-[#cccc00]/30 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-[#cccc00] group-hover:text-black transition-all">
                <Plus size={20} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Fundar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. TELA INICIAL COMPLETA (HOME / RANKING) COM GRUPO
  const activeIdx = selectedGroupIndex !== null ? selectedGroupIndex : 0;
  const currentGroup = userGroups[activeIdx]?.groups;
  const currentRole = userGroups[activeIdx]?.role;
  const progressPercentage = Math.min((dailyPoints / 4) * 100, 100);
  
  // Cálculo dinâmico para o líder
  const leaderPoints = ranking[0]?.points || 0;
  const myPoints = ranking.find(u => u.username === userProfile?.username)?.points || 0;
  const pointsToLeader = leaderPoints - myPoints;
  const isLeader = ranking[0]?.username === userProfile?.username;

  return (
    <div className="min-h-screen bg-black flex flex-col pb-40">
      {/* HEADER */}
      <header className="pt-12 pb-4 px-6 flex justify-between items-center bg-black z-50">
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="text-white opacity-70 hover:opacity-100 transition-opacity"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        
        <div className="flex flex-col items-center">
          <img src="/oryonforgevertical.webp" alt="Oryon Forge" className="h-12 w-auto object-contain" />
          {userGroups.length > 1 && (
            <div className="flex gap-1 mt-1">
              {userGroups.map((_, i) => (
                <button 
                  key={i}
                  onClick={() => {
                    setSelectedGroupIndex(i);
                    if (session) fetchUserData(session.user.id);
                  }}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeIdx ? 'bg-[#cccc00] w-4' : 'bg-white/20'}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {currentRole === 'admin' && (
            <button 
              onClick={() => router.push(`/admin/${currentGroup.id}`)}
              className="text-[#cccc00] opacity-80 hover:opacity-100 transition-opacity"
            >
              <ShieldPlus size={22} />
            </button>
          )}
          <button 
            onClick={() => setToast({ isVisible: true, message: 'Nenhuma notificação nova.', type: 'success' })}
            className="text-white opacity-70 hover:opacity-100 transition-opacity relative"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            <span className="absolute top-0 right-0 w-2 h-2 bg-[#cccc00] rounded-full border-2 border-black"></span>
          </button>
        </div>
      </header>

      {/* MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {showMenu && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMenu(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed top-0 left-0 bottom-0 w-[300px] bg-black/95 backdrop-blur-2xl z-[70] p-0 border-r border-[#cccc00]/10 flex flex-col shadow-[10px_0_40px_rgba(0,0,0,0.8)]"
            >
              {/* Sidebar Header */}
              <div className="p-8 pb-4 flex justify-between items-center">
                <img src="/oryonforgevertical.webp" alt="Oryon Forge" className="h-16 w-auto object-contain" />
                <button 
                  onClick={() => setShowMenu(false)}
                  className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#606070] hover:text-white transition-colors"
                >
                  <Plus className="rotate-45" size={20} />
                </button>
              </div>

              <div className="px-6 py-8 flex-1">
                <p className="text-[10px] font-black text-[#cccc00] uppercase tracking-[0.3em] mb-8 px-2 opacity-50">Menu Principal</p>
                
                <nav className="flex flex-col gap-2">
                  {[
                    { label: 'Ranking Arena', icon: <Trophy size={20} />, active: true, href: '/' },
                    { label: 'Feed de Atividades', icon: <Hash size={20} />, active: false, href: '/feed' },
                    { label: 'Meu Perfil', icon: <Users size={20} />, active: false, href: '/perfil' },
                    { 
                      label: 'Trocar de Arena', 
                      icon: <ArrowRight size={20} />, 
                      active: false, 
                      onClick: () => {
                        setHasConfirmedGroup(false);
                        setShowMenu(false);
                      }
                    },
                    { label: 'Regras da Forge', icon: <Plus className="rotate-45" size={20} />, active: false, href: '/regras' },
                  ].map((item, i) => {
                    const content = (
                      <>
                        <span className={item.active ? 'text-[#cccc00]' : 'text-[#404050]'}>{item.icon}</span>
                        {item.label}
                      </>
                    );

                    if (item.onClick) {
                      return (
                        <button
                          key={i}
                          onClick={item.onClick}
                          className="flex items-center gap-4 px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.15em] transition-all text-[#606070] hover:text-white hover:bg-white/5"
                        >
                          {content}
                        </button>
                      );
                    }

                    return (
                      <Link 
                        key={i}
                        href={item.href || '#'}
                        onClick={() => setShowMenu(false)}
                        className={`flex items-center gap-4 px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.15em] transition-all ${
                          item.active 
                          ? 'bg-[#cccc00]/10 text-[#cccc00] border border-[#cccc00]/20 shadow-[0_0_15px_rgba(204,204,0,0.1)]' 
                          : 'text-[#606070] hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {content}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar Footer */}
              <div className="p-8 border-t border-white/5 bg-white/5 backdrop-blur-lg">
                <button 
                  onClick={async () => {
                    await supabase.auth.signOut();
                    router.push('/login');
                  }}
                  className="w-full flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20 group-hover:bg-red-500 group-hover:text-white transition-all">
                      <Plus className="rotate-45" size={18} />
                    </div>
                    <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em]">Encerrar Sessão</span>
                  </div>
                  <ArrowRight size={14} className="text-red-500/40 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="px-4 flex-1">
        {/* HERO CARD */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative glass-card p-8 rounded-[2.5rem] border-white/5 overflow-hidden mb-10 min-h-[280px] flex flex-col justify-between"
        >
          {/* Background Graphic Placeholder */}
          <div className="absolute top-0 right-0 w-full h-full opacity-40 pointer-events-none">
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-[#cccc00]/20 to-transparent" />
            <div className="absolute -right-20 top-0 w-64 h-full bg-[#cccc00]/10 blur-[100px] rounded-full" />
            <img src="/imginicial.webp" alt="" className="absolute right-[-15%] top-[-10%] h-[120%] w-auto object-contain mix-blend-screen opacity-50 grayscale sepia brightness-150 contrast-125 scale-110" />
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl font-black text-white mb-2 italic">Fala, {userProfile?.username}! 👊🏾</h2>
            <p className="text-[#A0A0B8] text-[11px] uppercase tracking-[0.2em] font-bold">Hoje você acumulou {dailyPoints} pontos.</p>
            
            <div className="w-1/2 h-3 bg-white/5 rounded-full mt-6 overflow-hidden border border-white/5 p-[1px]">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                className="h-full bg-gradient-to-r from-[#cccc00] to-yellow-400 rounded-full shadow-[0_0_15px_rgba(204,204,0,0.6)]"
              />
            </div>

            <div className="mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-white">{dailyPoints}</span>
                <span className="text-[#A0A0B8] text-2xl font-bold uppercase tracking-tighter">/4</span>
              </div>
              <p className="text-[10px] text-[#cccc00] uppercase font-black tracking-[0.3em] mt-1">Metas batidas hoje</p>
            </div>
          </div>

          <div className="relative z-10 mt-8">
            <div className="glass-panel py-4 px-5 rounded-[1.5rem] border-[#cccc00]/30 flex items-center gap-4 bg-[#cccc00]/5 backdrop-blur-sm max-w-[280px]">
              <div className="w-12 h-12 rounded-2xl bg-[#cccc00]/10 flex items-center justify-center border border-[#cccc00]/30 shadow-[0_0_15px_rgba(204,204,0,0.15)]">
                <Trophy size={22} className="text-[#cccc00]" />
              </div>
              <div>
                <p className="text-[11px] font-black text-white uppercase tracking-wider leading-none mb-1.5">
                  {isLeader ? 'MANTENHA A' : 'FALTAM'} <span className="text-[#cccc00]">{isLeader ? 'LIDERANÇA' : `${pointsToLeader} PONTOS`}</span>
                </p>
                <p className="text-[10px] text-[#A0A0B8] font-medium">
                  {isLeader ? 'Você é o atual campeão!' : `Para alcançar ${ranking[0]?.username}`}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RANKING SECTION */}
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#cccc00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>
            Ranking Geral
          </h3>
          <button 
            onClick={() => router.push('/feed')}
            className="text-[10px] font-bold text-[#cccc00] uppercase tracking-widest flex items-center gap-1 hover:brightness-125 transition-all"
          >
            Ver todos <ArrowRight size={12} />
          </button>
        </div>

        <div className="flex flex-col gap-2 mb-10">
          <AnimatePresence>
            {ranking.length > 0 ? (
              ranking.map((user, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className={`p-4 rounded-2xl flex items-center justify-between border ${
                    user.username === userProfile?.username 
                      ? 'border-[#cccc00]/30 bg-[#cccc00]/5' 
                      : 'border-white/5 bg-[#0A0A0F]/40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 flex justify-center">
                      {index === 0 ? <span className="text-2xl">🥇</span> : 
                       index === 1 ? <span className="text-2xl">🥈</span> :
                       index === 2 ? <span className="text-2xl">🥉</span> :
                       <span className="text-lg font-black text-[#606070]">{index + 1}º</span>}
                    </div>
                    
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 overflow-hidden">
                      <Users size={20} className="text-[#606070]" />
                    </div>

                    <div>
                      <p className={`text-sm font-black uppercase tracking-tight ${user.username === userProfile?.username ? 'text-[#cccc00]' : 'text-white'}`}>
                        {user.username === userProfile?.username ? 'VOCÊ' : user.username}
                      </p>
                      <p className="text-[10px] text-[#A0A0B8] flex items-center gap-1 mt-0.5 font-bold uppercase tracking-widest">
                        <span className="text-orange-500">🔥</span> 2 dias de streak
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xl font-black text-[#cccc00] leading-none">{user.points}</span>
                    <span className="text-[10px] text-[#A0A0B8] ml-1 uppercase font-black">pts</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="glass-panel p-10 text-center rounded-3xl border-dashed border-white/10">
                <p className="text-[#606070] text-sm italic">Nenhum ponto registrado ainda.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* DESTAQUE DO DIA */}
        <div className="mb-6">
          <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-2 mb-4 px-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#cccc00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path></svg>
            Destaque do Dia
          </h3>
          
          <div className="glass-panel p-4 rounded-2xl border-white/10 flex items-center justify-between bg-[#0A0A0F]/60">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <Users size={24} className="text-[#606070]" />
              </div>
              <div>
                <p className="text-sm font-black text-[#cccc00] uppercase tracking-tight">
                  {highlight?.username || 'Ninguém ainda'}
                </p>
                <p className="text-[10px] text-[#A0A0B8] font-bold">Fez {highlight?.points || 0} pontos hoje</p>
              </div>
            </div>

            <div className="px-4 py-2 rounded-full border border-[#cccc00]/40 bg-[#cccc00]/10 flex items-center gap-2 shadow-[0_0_15px_rgba(204,204,0,0.2)]">
              <Trophy size={14} className="text-[#cccc00]" />
              <span className="text-sm font-black text-[#cccc00]">{highlight?.points || 0} pts</span>
            </div>
          </div>
        </div>
      </main>

      {/* CTA FLUTUANTE COM ANIMAÇÃO DE MINIMIZAÇÃO */}
      <div className="fixed bottom-24 left-0 right-0 px-6 z-50 pointer-events-none flex justify-center">
        <motion.div
          layout
          initial={false}
          animate={{
            width: isMinimized ? '48px' : 'auto',
            x: isMinimized ? 130 : 0, // Ajuste para o canto direito no mobile
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="pointer-events-auto"
        >
          <Link
            href="/registro"
            className={`h-12 rounded-full font-black uppercase tracking-[0.2em] bg-[#cccc00] text-black shadow-[0_10px_25px_rgba(204,204,0,0.4)] flex items-center justify-center transition-all overflow-hidden ${
              isMinimized ? 'w-12 p-0' : 'px-6 w-full'
            }`}
          >
            <motion.div
              animate={isMinimized ? { 
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0]
              } : {}}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <Plus size={20} strokeWidth={4} />
            </motion.div>
            
            <AnimatePresence>
              {!isMinimized && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="text-[10px] ml-2 whitespace-nowrap"
                >
                  Registrar
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </motion.div>
      </div>

      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />
    </div>
  );
}
