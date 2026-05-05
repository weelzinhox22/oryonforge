'use client';

import { Loader2 } from 'lucide-react';

interface SubmitButtonProps {
  disabled: boolean;
  loading: boolean;
  points: number;
  missingActivity: boolean;
  missingInput: boolean;
  missingProof: boolean;
}

export default function SubmitButton({
  disabled,
  loading,
  points,
  missingActivity,
  missingInput,
  missingProof,
}: SubmitButtonProps) {
  // Determine helper text
  let helperText = '';
  if (missingActivity) helperText = 'Selecione uma atividade';
  else if (missingInput) helperText = 'Informe a duração ou distância';
  else if (points === 0) helperText = 'Mínimo não atingido para pontuar';
  else if (missingProof) helperText = 'Anexe a comprovação para continuar';

  return (
    <div className="flex flex-col gap-2">
      <button
        id="submit-activity-btn"
        type="submit"
        disabled={disabled || loading}
        className={`
          relative w-full py-4 rounded-xl font-black text-base uppercase tracking-widest
          transition-all duration-200 flex items-center justify-center gap-3
          ${disabled || loading
            ? 'bg-[#1A1A24] text-[#606070] border border-[#2A2A3A] cursor-not-allowed'
            : 'bg-[#00FF87] text-[#0A0A0F] glow-neon hover:bg-[#00FFB3] active:scale-[0.98] cursor-pointer'
          }
        `}
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Enviando...</span>
          </>
        ) : (
          <>
            <span>⚡</span>
            <span>Enviar Atividade</span>
            {points > 0 && !disabled && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold bg-[#0A0A0F] text-[#00FF87] px-2 py-0.5 rounded-full">
                +{points} {points === 1 ? 'pt' : 'pts'}
              </span>
            )}
          </>
        )}
      </button>

      {helperText && (
        <p className="text-xs text-center text-[#606070] font-medium">{helperText}</p>
      )}
    </div>
  );
}
