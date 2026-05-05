'use client';

import { useState, useCallback, useMemo } from 'react';
import { ChevronLeft, Zap, Trophy, Users } from 'lucide-react';
import { ActivityDefinition } from '@/types/fitness';
import { ACTIVITIES, MAX_DAILY_POINTS } from '@/lib/activities';
import { calculateEarnablePoints, toTotalMinutes } from '@/lib/points';
import ActivityGrid from '@/components/ActivityGrid';
import DurationInput from '@/components/DurationInput';
import PointsPreview from '@/components/PointsPreview';
import ProofUpload from '@/components/ProofUpload';
import DailyProgress from '@/components/DailyProgress';
import SubmitButton from '@/components/SubmitButton';

// Mock: replace with real Supabase query
const MOCK_POINTS_TODAY = 1;

type Step = 'activity' | 'input' | 'proof';

export default function RegistroPage() {
  const [selected, setSelected] = useState<ActivityDefinition | null>(null);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const totalMinutes = useMemo(() => toTotalMinutes(hours, minutes), [hours, minutes]);

  const calculatedPoints = useMemo(() => {
    if (!selected) return 0;
    return calculateEarnablePoints(selected, totalMinutes, distanceKm, MOCK_POINTS_TODAY);
  }, [selected, totalMinutes, distanceKm]);

  const hasInput = selected
    ? selected.metric === 'time'
      ? totalMinutes > 0
      : distanceKm > 0
    : false;

  const canSubmit = !!selected && hasInput && calculatedPoints > 0 && !!proofFile;

  const handleSelectActivity = useCallback((activity: ActivityDefinition) => {
    setSelected(activity);
    // Reset inputs when switching activity
    setHours(0);
    setMinutes(0);
    setDistanceKm(0);
  }, []);

  const handleProofChange = useCallback((file: File | null, url: string | null) => {
    setProofFile(file);
    setProofPreviewUrl(url);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    try {
      // TODO: Upload proof to Supabase Storage + insert activity_log
      await new Promise((res) => setTimeout(res, 2000)); // simulate
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  /* SUCCESS STATE */
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="animate-slide-up flex flex-col items-center gap-6">
          {/* Trophy */}
          <div className="relative">
            <div className="w-28 h-28 rounded-3xl glass-card flex items-center justify-center">
              <Trophy className="w-14 h-14 text-[#00FF87]" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#00FF87] flex items-center justify-center shadow-[0_4px_10px_rgba(0,255,135,0.4)]">
              <span className="text-xs font-black text-[#0A0A0F]">+{calculatedPoints}</span>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-black text-[#F0F0F6] mb-2">
              Atividade Registrada!
            </h1>
            <p className="text-[#A0A0B8] text-sm">
              Sua atividade foi enviada para aprovação.<br />
              Continue assim, guerreiro! 🔥
            </p>
          </div>

          {/* Points earned */}
          <div className="flex items-center gap-3 bg-[#1A1A24] border border-[#00FF87] rounded-2xl px-6 py-4">
            <Zap size={20} className="text-[#00FF87]" />
            <div>
              <p className="text-xs text-[#A0A0B8]">Pontos conquistados</p>
              <p className="text-2xl font-black text-[#00FF87]">+{calculatedPoints} pts</p>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              onClick={() => {
                setSubmitted(false);
                setSelected(null);
                setHours(0);
                setMinutes(0);
                setDistanceKm(0);
                setProofFile(null);
                setProofPreviewUrl(null);
              }}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#00FF87] text-[#0A0A0F] shadow-[0_4px_15px_rgba(0,255,135,0.2)] hover:bg-[#00FFB3] transition-colors"
            >
              ⚡ Registrar outra atividade
            </button>
            <button
              onClick={() => window.history.back()}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#1A1A24] text-[#A0A0B8] border border-[#2A2A3A] hover:border-[#3A3A4A] transition-colors"
            >
              Ver Ranking
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col">
      {/* ============ HEADER ============ */}
      <header className="sticky top-0 z-40 bg-[#0A0A0F]/95 backdrop-blur-md border-b border-[#1E1E2A]">
        <div className="flex items-center justify-between px-4 py-3.5">
          {/* Back button */}
          <button
            onClick={() => window.history.back()}
            className="w-9 h-9 rounded-xl bg-[#1A1A24] border border-[#2A2A3A] flex items-center justify-center hover:border-[#00FF87] hover:text-[#00FF87] text-[#A0A0B8] transition-all duration-200"
            aria-label="Voltar"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Branding */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5">
              <Zap size={14} className="text-[#00FF87]" fill="#00FF87" />
              <span
                className="text-base font-black tracking-widest text-[#F0F0F6] uppercase"
                style={{ fontFamily: "'Rajdhani', 'Inter', sans-serif", letterSpacing: '0.12em' }}
              >
                ORYON
              </span>
              <span
                className="text-base font-black tracking-widest text-[#00FF87] uppercase drop-shadow-[0_0_8px_rgba(0,255,135,0.5)]"
                style={{ fontFamily: "'Rajdhani', 'Inter', sans-serif", letterSpacing: '0.12em' }}
              >
                FORGE
              </span>
            </div>
            <span className="text-[9px] font-bold text-[#606070] uppercase tracking-[0.2em]">
              Registrar atividade
            </span>
          </div>

          {/* Daily mini indicator */}
          <div className="flex items-center gap-1 bg-[#1A1A24] border border-[#2A2A3A] rounded-xl px-2.5 py-1.5">
            <Trophy size={11} className="text-[#00FF87]" />
            <span className="text-xs font-black text-[#F0F0F6]">
              {MOCK_POINTS_TODAY}
            </span>
            <span className="text-xs font-semibold text-[#606070]">/{MAX_DAILY_POINTS}</span>
          </div>
        </div>
      </header>

      {/* ============ CONTENT ============ */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 pb-6 pt-5 flex flex-col gap-6 max-w-lg mx-auto">

            {/* ---- DAILY PROGRESS ---- */}
            <DailyProgress pointsToday={MOCK_POINTS_TODAY} />

            {/* ---- ACTIVITY SELECTION ---- */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#00FF87] text-[#0A0A0F] text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  <h2 className="text-sm font-bold text-[#F0F0F6] uppercase tracking-wider">
                    Qual atividade?
                  </h2>
                </div>
                {selected && (
                  <span className="ml-auto text-xs font-bold text-[#00FF87] flex items-center gap-1">
                    <selected.icon size={14} />
                    <span>{selected.name}</span>
                  </span>
                )}
              </div>
              <ActivityGrid selected={selected} onSelect={handleSelectActivity} />
            </section>

            {/* ---- DURATION / DISTANCE (shown after selection) ---- */}
            {selected && (
              <section className="glass-card p-4 flex flex-col gap-4 animate-slide-up">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#00FF87] text-[#0A0A0F] text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  <h2 className="text-sm font-bold text-[#F0F0F6] uppercase tracking-wider">
                    {selected.metric === 'time' ? 'Duração' : 'Distância'}
                  </h2>
                </div>

                <DurationInput
                  activity={selected}
                  hours={hours}
                  minutes={minutes}
                  distanceKm={distanceKm}
                  onHoursChange={setHours}
                  onMinutesChange={setMinutes}
                  onDistanceChange={setDistanceKm}
                />

                {/* Points preview inline */}
                {hasInput && (
                  <div className="border-t border-[#1E1E2A] pt-4">
                    <PointsPreview
                      points={calculatedPoints}
                      pointsToday={MOCK_POINTS_TODAY}
                      maxPoints={MAX_DAILY_POINTS}
                    />
                  </div>
                )}
              </section>
            )}

            {/* ---- PROOF UPLOAD (shown after activity selected) ---- */}
            {selected && (
              <section className="glass-card p-4 animate-slide-up">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-6 h-6 rounded-full bg-[#00FF87] text-[#0A0A0F] text-xs font-black flex items-center justify-center">
                    3
                  </span>
                  <h2 className="text-sm font-bold text-[#F0F0F6] uppercase tracking-wider">
                    Comprovação
                  </h2>
                </div>
                <ProofUpload
                  file={proofFile}
                  previewUrl={proofPreviewUrl}
                  onFileChange={handleProofChange}
                />
              </section>
            )}

            {/* ---- SUMMARY CARD (when ready to submit) ---- */}
            {canSubmit && (
              <section className="rounded-xl border border-[#00FF8730] bg-[#00FF870A] p-4 flex flex-col gap-3 animate-slide-up">
                <p className="text-xs font-bold text-[#00FF87] uppercase tracking-wider">
                  ✅ Resumo da Atividade
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[10px] text-[#606070] uppercase tracking-wider">Atividade</p>
                    <p className="text-sm font-bold text-[#F0F0F6] mt-0.5 flex items-center gap-1">
                      <selected.icon size={16} /> {selected!.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#606070] uppercase tracking-wider">
                      {selected!.metric === 'time' ? 'Duração' : 'Distância'}
                    </p>
                    <p className="text-sm font-bold text-[#F0F0F6] mt-0.5">
                      {selected!.metric === 'time'
                        ? `${String(hours).padStart(2,'0')}h ${String(minutes).padStart(2,'0')}min`
                        : `${distanceKm} km`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#606070] uppercase tracking-wider">Pontos</p>
                    <p className="text-lg font-black text-[#00FF87] mt-0.5">
                      +{calculatedPoints}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#606070] uppercase tracking-wider">Comprovação</p>
                    <p className="text-sm font-bold text-[#00FF87] mt-0.5">✓ Anexada</p>
                  </div>
                </div>
              </section>
            )}

            {/* Bottom spacer for fixed CTA */}
            <div className="h-24" />
          </div>
        </div>

        {/* ============ FIXED CTA ============ */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0F]/95 backdrop-blur-md border-t border-[#1E1E2A] px-4 pt-3 safe-bottom">
          <SubmitButton
            disabled={!canSubmit}
            loading={loading}
            points={calculatedPoints}
            missingActivity={!selected}
            missingInput={!!selected && !hasInput}
            missingProof={!!selected && hasInput && !proofFile}
          />
        </div>
      </form>
    </div>
  );
}
