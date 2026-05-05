'use client';

import { useRef, useState } from 'react';
import { Upload, X, FileVideo, Image as ImageIcon } from 'lucide-react';

interface ProofUploadProps {
  file: File | null;
  previewUrl: string | null;
  onFileChange: (file: File | null, previewUrl: string | null) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime'];
const MAX_SIZE_MB = 50;

export default function ProofUpload({ file, previewUrl, onFileChange }: ProofUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFile(f: File) {
    setError(null);
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setError('Formato não suportado. Use JPG, PNG, WEBP, MP4 ou MOV.');
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Arquivo muito grande. Máximo ${MAX_SIZE_MB}MB.`);
      return;
    }
    const url = URL.createObjectURL(f);
    onFileChange(f, url);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }

  function handleRemove() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    onFileChange(null, null);
    if (inputRef.current) inputRef.current.value = '';
    setError(null);
  }

  const isVideo = file?.type.startsWith('video');

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-[#A0A0B8] uppercase tracking-wider">
          Comprovação
        </p>
        <span className="text-[10px] font-bold text-[#FF4466] bg-[#FF446615] border border-[#FF446630] px-2 py-0.5 rounded-full">
          OBRIGATÓRIO
        </span>
      </div>

      {!file ? (
        <button
          type="button"
          id="proof-upload-area"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`
            relative flex flex-col items-center justify-center gap-3
            border-2 border-dashed rounded-xl p-8 w-full text-center
            transition-all duration-200 cursor-pointer
            ${dragOver
              ? 'border-[#00FF87] bg-[#00FF8712]'
              : 'border-[#2A2A3A] bg-[#111118] hover:border-[#00FF87] hover:bg-[#00FF870A]'
            }
          `}
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
              dragOver ? 'bg-[#00FF8725]' : 'bg-[#1A1A24]'
            }`}
          >
            <Upload
              size={22}
              className={`transition-colors duration-200 ${dragOver ? 'text-[#00FF87]' : 'text-[#606070]'}`}
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#F0F0F6]">
              Toque para enviar foto ou vídeo
            </p>
            <p className="text-xs text-[#606070] mt-1">
              ou arraste o arquivo aqui
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {['JPG', 'PNG', 'WEBP', 'MP4', 'MOV'].map((fmt) => (
              <span
                key={fmt}
                className="text-[10px] font-bold text-[#606070] bg-[#1A1A24] border border-[#2A2A3A] px-2 py-0.5 rounded"
              >
                {fmt}
              </span>
            ))}
            <span className="text-[10px] text-[#606070]">· máx. {MAX_SIZE_MB}MB</span>
          </div>
        </button>
      ) : (
        /* PREVIEW */
        <div className="relative rounded-xl overflow-hidden border border-[#00FF87] bg-[#111118]">
          {isVideo ? (
            <video
              src={previewUrl!}
              controls
              className="w-full max-h-48 object-cover"
            />
          ) : (
            <img
              src={previewUrl!}
              alt="Comprovação"
              className="w-full max-h-48 object-cover"
            />
          )}

          {/* Overlay info */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-center gap-2">
            {isVideo
              ? <FileVideo size={14} className="text-[#00FF87]" />
              : <ImageIcon size={14} className="text-[#00FF87]" />
            }
            <span className="text-xs font-medium text-[#F0F0F6] truncate flex-1">
              {file.name}
            </span>
            <span className="text-xs text-[#A0A0B8]">
              {(file.size / 1024 / 1024).toFixed(1)}MB
            </span>
          </div>

          {/* Remove button */}
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 border border-[#2A2A3A] flex items-center justify-center hover:bg-[#FF4466] hover:border-[#FF4466] transition-all duration-200"
          >
            <X size={14} className="text-[#F0F0F6]" />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-[#FF4466] font-medium">{error}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
