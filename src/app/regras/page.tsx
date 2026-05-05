'use client';

import { Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ACTIVITIES } from '@/lib/activities';

export default function RegrasPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col pb-24 px-4 pt-8">
      <h1 className="text-2xl font-black text-[#F0F0F6] mb-6 tracking-wider">REGRAS GERAIS</h1>
      
      <div className="glass-panel p-5 rounded-2xl mb-8 border-[#FFB800]/20">
        <h2 className="text-sm font-bold text-[#FFB800] uppercase tracking-wider mb-4 flex items-center gap-2">
          <AlertTriangle size={18} />
          Importante
        </h2>
        <ul className="text-sm text-[#A0A0B8] space-y-3">
          <li className="flex items-start gap-2">
            <span className="text-[#00FF87] mt-0.5">•</span>
            Sem pontuação parcial. (Ex: se a regra é 30min = 1 ponto, 59min = 1 ponto).
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#00FF87] mt-0.5">•</span>
            Máximo de 4 pontos por dia.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#00FF87] mt-0.5">•</span>
            Comprovação (foto do relógio, app, gym) é obrigatória.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#00FF87] mt-0.5">•</span>
            O registro só vale para atividades do próprio dia.
          </li>
        </ul>
      </div>

      <h2 className="text-sm font-bold text-[#F0F0F6] uppercase tracking-wider mb-4 px-2 flex items-center gap-2">
        <CheckCircle2 size={16} className="text-[#00FF87]" />
        Pontuação por Atividade
      </h2>
      
      <div className="grid grid-cols-1 gap-3">
        {ACTIVITIES.map((activity) => (
          <div key={activity.id} className="glass-card p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <activity.icon size={20} className="text-[#A0A0B8]" />
              <span className="font-bold text-[#F0F0F6]">{activity.name}</span>
            </div>
            <span className="text-xs font-black text-[#00FF87] bg-[#00FF87]/10 px-2 py-1 rounded-md">
              {activity.description}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
