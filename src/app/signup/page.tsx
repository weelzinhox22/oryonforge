'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronLeft, User, Mail, Lock, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Toast from '@/components/Toast';

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'error' as 'success' | 'error' });

  const handleRegister = async () => {
    if (!username || !email || !password || !fullName) {
      setToast({ isVisible: true, message: 'Preencha todos os campos.', type: 'error' });
      return;
    }
    if (password.length < 6) {
      setToast({ isVisible: true, message: 'A senha deve ter no mínimo 6 caracteres.', type: 'error' });
      return;
    }
    if (!agreeTerms) {
      setToast({ isVisible: true, message: 'Você precisa aceitar os termos de uso.', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
            full_name: fullName,
          }
        }
      });

      if (signUpError) throw signUpError;

      // Se o cadastro foi um sucesso, criamos o perfil manualmente caso a trigger falhe ou esteja desativada
      if (signUpData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: signUpData.user.id,
            username: username,
            full_name: fullName
          });
        
        if (profileError) {
          console.warn('Erro ao criar perfil, mas conta foi criada:', profileError);
        }
      }

      setToast({ isVisible: true, message: 'Conta criada! Bem-vindo à arena.', type: 'success' });
      
      // Give some time to show success toast
      setTimeout(() => {
        router.push('/?onboarding=true');
      }, 1500);
    } catch (err: any) {
      console.error('Error signing up:', err);
      setToast({ isVisible: true, message: err.message || 'Erro ao criar conta.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#F0F0F6] flex flex-col relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#cccc00]/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* LOGO ICON */}
      <div className="w-full flex justify-center pt-8 relative z-10">
        <img 
          src="/oryonforgeico.png" 
          alt="Oryon Icon" 
          className="w-16 h-16 drop-shadow-[0_0_15px_rgba(204,204,0,0.3)]"
        />
      </div>
      
      {/* HEADER */}
      <header className="p-6 pt-4 flex items-center gap-4 relative z-10">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl glass-panel border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-black tracking-widest uppercase" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
          CRIAR <span className="text-[#cccc00]">CONTA</span>
        </h1>
      </header>

      <main className="flex-1 px-6 pt-2 pb-12 relative z-10 max-w-sm mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <p className="text-sm text-[#606070] font-medium tracking-wide">
            Junte-se à maior arena de fitness competitiva e supere seus limites.
          </p>

          <div className="space-y-4">
            {/* Campo: Nome Completo */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#606070] uppercase tracking-widest ml-1">Nome Completo</label>
              <div className="glass-panel p-3.5 rounded-xl border-white/10 flex items-center gap-3 focus-within:border-[#cccc00]/50 transition-all">
                <User size={18} className="text-[#cccc00]" />
                <input 
                  type="text" 
                  placeholder="Ex: João Silva" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-transparent w-full focus:outline-none text-sm font-medium"
                />
              </div>
            </div>

            {/* Campo: Usuário */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#606070] uppercase tracking-widest ml-1">Nome de Usuário</label>
              <div className="glass-panel p-3.5 rounded-xl border-white/10 flex items-center gap-3 focus-within:border-[#cccc00]/50 transition-all">
                <ShieldCheck size={18} className="text-[#cccc00]" />
                <input 
                  type="text" 
                  placeholder="como os outros te verão" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-transparent w-full focus:outline-none text-sm font-medium"
                />
              </div>
            </div>

            {/* Campo: E-mail */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#606070] uppercase tracking-widest ml-1">E-mail</label>
              <div className="glass-panel p-3.5 rounded-xl border-white/10 flex items-center gap-3 focus-within:border-[#cccc00]/50 transition-all">
                <Mail size={18} className="text-[#cccc00]" />
                <input 
                  type="email" 
                  placeholder="seu@email.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent w-full focus:outline-none text-sm font-medium"
                />
              </div>
            </div>

            {/* Campo: Senha */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#606070] uppercase tracking-widest ml-1">Senha</label>
              <div className="glass-panel p-3.5 rounded-xl border-white/10 flex items-center gap-3 focus-within:border-[#cccc00]/50 transition-all">
                <Lock size={18} className="text-[#cccc00]" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="no mínimo 6 caracteres" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent w-full focus:outline-none text-sm font-medium"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#606070] hover:text-[#cccc00] transition-colors pr-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Termos de Uso */}
            <div className="flex items-start gap-3 pt-2">
              <label className="relative flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-5 h-5 border-2 border-white/10 rounded-md peer-checked:bg-[#cccc00] peer-checked:border-[#cccc00] transition-all flex items-center justify-center">
                  {agreeTerms && <div className="w-2.5 h-1.5 border-l-2 border-b-2 border-black -rotate-45 mb-0.5" />}
                </div>
              </label>
              <p className="text-xs text-[#606070] leading-tight">
                Eu li e concordo com os{' '}
                <button 
                  type="button" 
                  onClick={() => router.push('/termos')}
                  className="text-[#cccc00] hover:underline font-bold"
                >
                  Termos de Uso
                </button>{' '}
                e a política de privacidade.
              </p>
            </div>
          </div>

          <button 
            onClick={handleRegister}
            disabled={isSubmitting}
            className="w-full py-4 mt-6 rounded-xl font-black text-sm uppercase tracking-widest bg-[#cccc00] text-black shadow-[0_0_25px_rgba(204,204,0,0.3)] hover:shadow-[0_0_35px_rgba(204,204,0,0.5)] transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Registrar e Começar'}
          </button>

          <p className="text-center text-xs text-[#606070] mt-4">
            Já tem uma conta?{' '}
            <button 
              type="button" 
              onClick={() => router.push('/')}
              className="text-[#cccc00] font-bold"
            >
              Fazer Login
            </button>
          </p>
        </motion.div>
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
