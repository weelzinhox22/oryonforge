'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Toast from '@/components/Toast';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'error' as 'success' | 'error' });

  const handleLogin = async () => {
    if (!email || !password) {
      setToast({ isVisible: true, message: 'Preencha todos os campos.', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setToast({ isVisible: true, message: 'Bem-vindo de volta!', type: 'success' });
      
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } catch (err: any) {
      console.error('Error signing in:', err);
      setToast({ isVisible: true, message: err.message || 'Erro ao entrar.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#F0F0F6] flex flex-col relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-[#cccc00]/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* LOGO ICON */}
      <div className="w-full flex justify-center pt-12 relative z-10">
        <img 
          src="/oryonforgeico.png" 
          alt="Oryon Icon" 
          className="w-16 h-16 drop-shadow-[0_0_15px_rgba(204,204,0,0.3)]"
        />
      </div>

      {/* HEADER */}
      <header className="p-6 pt-8 flex items-center gap-4 relative z-10">
        <button 
          onClick={() => router.push('/')}
          className="w-10 h-10 rounded-xl glass-panel border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-black tracking-widest uppercase" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
          FAZER <span className="text-[#cccc00]">LOGIN</span>
        </h1>
      </header>

      <main className="flex-1 px-6 pt-2 pb-12 relative z-10 max-w-sm mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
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
                  placeholder="Sua senha" 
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
            
            <div className="flex justify-end">
              <button className="text-[10px] font-bold text-[#606070] uppercase tracking-widest hover:text-[#cccc00] transition-colors">
                Esqueceu a senha?
              </button>
            </div>
          </div>

          <button 
            onClick={handleLogin}
            disabled={isSubmitting}
            className="w-full py-4 mt-6 rounded-xl font-black text-sm uppercase tracking-widest bg-[#cccc00] text-black shadow-[0_0_25px_rgba(204,204,0,0.3)] hover:shadow-[0_0_35px_rgba(204,204,0,0.5)] transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Entrar na Arena'}
          </button>

          <p className="text-center text-xs text-[#606070] mt-4">
            Não tem uma conta?{' '}
            <button 
              type="button" 
              onClick={() => router.push('/signup')}
              className="text-[#cccc00] font-bold"
            >
              Criar Conta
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
