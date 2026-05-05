'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { 
  ArrowLeft, 
  Settings, 
  Users, 
  Copy, 
  Check, 
  Trash2, 
  Save, 
  ShieldCheck,
  TrendingUp,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from '@/components/Toast';

export default function AdminPage() {
  const router = useRouter();
  const params = useParams();
  const groupId = params.id as string;
  const supabase = createClient();

  const [group, setGroup] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });
  
  // Form States
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchData();
  }, [groupId]);

  const fetchData = async () => {
    setIsLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      router.push('/login');
      return;
    }

    try {
      // Fetch Group Info & Verify Admin
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('*')
        .eq('id', groupId)
        .single();

      if (groupError || groupData.admin_id !== session.user.id) {
        setToast({ isVisible: true, message: 'Acesso negado. Apenas o Mestre pode ver isso.', type: 'error' });
        setTimeout(() => router.push('/'), 2000);
        return;
      }

      setGroup(groupData);
      setName(groupData.name);
      setDescription(groupData.description || '');

      // Fetch Members
      const { data: membersData } = await supabase
        .from('group_members')
        .select(`
          user_id,
          role,
          joined_at,
          profiles (username, full_name, avatar_url)
        `)
        .eq('group_id', groupId);

      setMembers(membersData || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateGroup = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('groups')
        .update({ name, description })
        .eq('id', groupId);

      if (error) throw error;
      setToast({ isVisible: true, message: 'Configurações salvas com sucesso!', type: 'success' });
    } catch (error: any) {
      setToast({ isVisible: true, message: error.message, type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setToast({ isVisible: true, message: 'Código de convite copiado!', type: 'success' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-[#cccc00] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header Fixo */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-[#cccc00]/10 px-6 h-20 flex items-center justify-between">
        <button 
          onClick={() => router.push('/')}
          className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#606070] hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="text-center">
          <h1 className="text-xs font-black uppercase tracking-[0.3em] text-[#cccc00]">Painel do Mestre</h1>
          <p className="text-[9px] text-[#606070] uppercase font-bold tracking-widest mt-0.5">{group?.name}</p>
        </div>
        <div className="w-10 h-10" /> {/* Spacer */}
      </header>

      <main className="pt-28 px-6 space-y-8">
        {/* Card de Boas-vindas / Info Rápida */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-[2rem] border-[#cccc00]/20 bg-gradient-to-br from-[#cccc00]/5 to-transparent"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#cccc00]/10 flex items-center justify-center border border-[#cccc00]/20">
              <ShieldCheck size={24} className="text-[#cccc00]" />
            </div>
            <div>
              <p className="text-[10px] font-black text-[#cccc00] uppercase tracking-[0.2em] mb-1">Status do Desafio</p>
              <p className="text-sm font-bold text-white uppercase tracking-tighter italic">Arena Ativa & Protegida</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
              <p className="text-[9px] font-black text-[#606070] uppercase tracking-widest mb-1">Membros</p>
              <p className="text-xl font-black text-white italic">{members.length}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
              <p className="text-[9px] font-black text-[#606070] uppercase tracking-widest mb-1">Duração</p>
              <p className="text-xl font-black text-white italic">{group?.period_days} Dias</p>
            </div>
          </div>
        </motion.div>

        {/* Configurações Gerais */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2 px-2">
            <Settings size={14} className="text-[#cccc00]" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A0A0B8]">Configurações Gerais</h2>
          </div>

          <div className="glass-card p-6 rounded-[2rem] space-y-6">
            <div>
              <label className="text-[9px] font-black text-[#606070] uppercase tracking-[0.2em] mb-3 block">Nome do Desafio</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-xs font-bold text-white focus:border-[#cccc00]/50 outline-none transition-all uppercase tracking-wider"
              />
            </div>

            <div>
              <label className="text-[9px] font-black text-[#606070] uppercase tracking-[0.2em] mb-3 block">Descrição / Grito de Guerra</label>
              <textarea 
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-xs font-bold text-white focus:border-[#cccc00]/50 outline-none transition-all uppercase tracking-wider resize-none"
                placeholder="Ex: Força e Honra na Arena Oryon!"
              />
            </div>

            <button 
              onClick={handleUpdateGroup}
              disabled={isSaving}
              className="w-full bg-[#cccc00] text-black h-14 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_10px_20px_rgba(204,204,0,0.2)] flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={18} />
                  Salvar Alterações
                </>
              )}
            </button>
          </div>
        </section>

        {/* Convite & Recrutamento */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2 px-2">
            <TrendingUp size={14} className="text-[#cccc00]" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A0A0B8]">Recrutamento</h2>
          </div>

          <div className="glass-card p-6 rounded-[2rem] border-[#cccc00]/10 bg-[#cccc00]/5 backdrop-blur-sm">
            <p className="text-[9px] font-black text-[#cccc00] uppercase tracking-[0.2em] mb-4">Código Secreto da Forge</p>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 bg-black/50 border border-[#cccc00]/20 rounded-xl px-6 py-4 flex items-center justify-center">
                <span className="text-3xl font-black text-[#cccc00] tracking-[0.4em]">{group?.invite_code}</span>
              </div>
              <button 
                onClick={handleCopyCode}
                className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${copied ? 'bg-green-500 text-white' : 'glass-panel text-[#cccc00]'}`}
              >
                {copied ? <Check size={24} /> : <Copy size={24} />}
              </button>
            </div>
            <p className="text-[9px] text-[#606070] mt-4 uppercase font-bold tracking-widest text-center">Compartilhe este código para convidar novos atletas.</p>
          </div>
        </section>

        {/* Membros na Arena */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2 px-2">
            <Users size={14} className="text-[#cccc00]" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A0A0B8]">Guerreiros na Arena</h2>
          </div>

          <div className="space-y-3">
            {members.map((member, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4 rounded-2xl flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 overflow-hidden">
                      {member.profiles.avatar_url ? (
                        <img src={member.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm font-black text-[#cccc00]">{member.profiles.username.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    {member.role === 'admin' && (
                      <div className="absolute -top-2 -right-2 w-5 h-5 bg-[#cccc00] rounded-lg flex items-center justify-center shadow-lg border-2 border-black">
                        <ShieldCheck size={10} className="text-black" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-black text-white italic uppercase tracking-tighter">{member.profiles.username}</p>
                    <p className="text-[9px] text-[#606070] font-bold uppercase tracking-widest">
                      Desde {new Date(member.joined_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                {member.role !== 'admin' && (
                  <button className="w-10 h-10 rounded-xl bg-red-500/5 text-red-500/30 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center border border-red-500/10">
                    <Trash2 size={16} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <Toast 
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />
    </div>
  );
}
