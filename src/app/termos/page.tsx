'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

export default function TermosPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black text-[#F0F0F6] flex flex-col p-6">
      <header className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl glass-panel border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-black tracking-widest uppercase" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
          TERMOS DE <span className="text-[#cccc00]">USO</span>
        </h1>
      </header>

      <main className="flex-1 space-y-6 text-sm text-[#A0A0B8] leading-relaxed max-w-2xl mx-auto">
        <section>
          <h2 className="text-[#F0F0F6] font-bold uppercase tracking-wider mb-2">1. Aceitação dos Termos</h2>
          <p>Ao acessar e utilizar o Oryon Forge, você concorda em cumprir e estar vinculado a estes Termos de Uso. Se você não concordar com qualquer parte destes termos, você não deve utilizar o aplicativo.</p>
        </section>

        <section>
          <h2 className="text-[#F0F0F6] font-bold uppercase tracking-wider mb-2">2. Uso da Plataforma</h2>
          <p>O Oryon Forge é uma plataforma de gamificação fitness. Você é responsável por garantir que as informações de treino registradas sejam verdadeiras. A má fé no registro de atividades pode resultar na suspensão da sua conta.</p>
        </section>

        <section>
          <h2 className="text-[#F0F0F6] font-bold uppercase tracking-wider mb-2">3. Privacidade e Dados</h2>
          <p>Seus dados são protegidos conforme nossa Política de Privacidade. Utilizamos o Supabase para autenticação e armazenamento seguro de dados. Seus dados de perfil (nome de usuário e pontos) são visíveis para outros membros do seu grupo.</p>
        </section>

        <section>
          <h2 className="text-[#F0F0F6] font-bold uppercase tracking-wider mb-2">4. Responsabilidade</h2>
          <p>A prática de exercícios físicos envolve riscos. Consulte sempre um profissional de saúde antes de iniciar qualquer atividade intensa. O Oryon Forge não se responsabiliza por lesões ou danos decorrentes do uso da plataforma.</p>
        </section>

        <footer className="pt-12 text-center text-[#606070] text-xs">
          © 2026 Oryon Forge. Todos os direitos reservados.
        </footer>
      </main>
    </div>
  );
}
