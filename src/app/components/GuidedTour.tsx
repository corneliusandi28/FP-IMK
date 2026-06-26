import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight, ChevronLeft, Sparkles, BarChart2, Layers } from 'lucide-react';

export const TOUR_STORAGE_KEY = 'brainspark_tour_done';

interface TourStep {
  targetId: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

const STEPS: TourStep[] = [
  {
    targetId: 'tour-quickboost',
    title: 'Mulai Latihan Otak',
    description:
      'Tekan tombol ini untuk langsung memulai sesi latihan yang sudah disesuaikan dengan level kemampuan Anda. Cukup satu ketukan — permainan akan segera dimulai!',
    icon: <Sparkles className="w-6 h-6 text-indigo-600" />,
    placement: 'bottom',
  },
  {
    targetId: 'tour-difficulty',
    title: 'Pilih Tingkat Kesulitan',
    description:
      'Pilih tingkat kesulitan sesuai kemampuan Anda: Mudah (3×4 kartu), Sedang (4×4 kartu), atau Sulit (4×5 kartu). Mulailah dari yang Mudah jika baru pertama kali!',
    icon: <Layers className="w-6 h-6 text-indigo-600" />,
    placement: 'bottom',
  },
  {
    targetId: 'tour-stats',
    title: 'Pantau Perkembangan Anda',
    description:
      'Di sini Anda dapat melihat skor terbaik, jumlah sesi latihan, dan grafik perkembangan selama 7 hari terakhir. Latihan rutin setiap hari akan meningkatkan kemampuan memori Anda!',
    icon: <BarChart2 className="w-6 h-6 text-indigo-600" />,
    placement: 'top',
  },
];

const PADDING = 12;

function getTargetRect(id: string): DOMRect | null {
  const el = document.getElementById(id);
  if (!el) return null;
  return el.getBoundingClientRect();
}

interface TooltipPos {
  top: number;
  left: number;
  transformOrigin: string;
}

function computeTooltipPos(rect: DOMRect, placement: TourStep['placement'], tooltipW: number, tooltipH: number): TooltipPos {
  const gap = 16;
  switch (placement) {
    case 'bottom':
      return {
        top: rect.bottom + gap,
        left: Math.max(16, Math.min(window.innerWidth - tooltipW - 16, rect.left + rect.width / 2 - tooltipW / 2)),
        transformOrigin: 'top center',
      };
    case 'top':
      return {
        top: rect.top - tooltipH - gap,
        left: Math.max(16, Math.min(window.innerWidth - tooltipW - 16, rect.left + rect.width / 2 - tooltipW / 2)),
        transformOrigin: 'bottom center',
      };
    case 'right':
      return {
        top: Math.max(16, rect.top + rect.height / 2 - tooltipH / 2),
        left: rect.right + gap,
        transformOrigin: 'left center',
      };
    case 'left':
    default:
      return {
        top: Math.max(16, rect.top + rect.height / 2 - tooltipH / 2),
        left: rect.left - tooltipW - gap,
        transformOrigin: 'right center',
      };
  }
}

interface Props {
  onDone: () => void;
}

export const GuidedTour: React.FC<Props> = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [visible, setVisible] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [tooltipSize, setTooltipSize] = useState({ w: 320, h: 200 });

  const current = STEPS[step];

  useEffect(() => {
    // Small delay so the dashboard has rendered
    const t = setTimeout(() => {
      setVisible(true);
      updateRect();
    }, 400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    updateRect();
    if (tooltipRef.current) {
      const { offsetWidth, offsetHeight } = tooltipRef.current;
      if (offsetWidth > 0) setTooltipSize({ w: offsetWidth, h: offsetHeight });
    }
  }, [step, visible]);

  useEffect(() => {
    const handleResize = () => updateRect();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [step]);

  const updateRect = () => {
    const rect = getTargetRect(current.targetId);
    setTargetRect(rect);
    if (rect) {
      const el = document.getElementById(current.targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const finish = () => {
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    onDone();
  };

  const goNext = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else finish();
  };

  const goPrev = () => {
    if (step > 0) setStep(s => s - 1);
  };

  if (!visible) return null;

  const spotX = targetRect ? targetRect.left - PADDING : -999;
  const spotY = targetRect ? targetRect.top - PADDING : -999;
  const spotW = targetRect ? targetRect.width + PADDING * 2 : 0;
  const spotH = targetRect ? targetRect.height + PADDING * 2 : 0;

  const tooltipPos = targetRect
    ? computeTooltipPos(
        { ...targetRect, top: spotY, bottom: spotY + spotH, left: spotX, right: spotX + spotW, width: spotW, height: spotH } as DOMRect,
        current.placement,
        tooltipSize.w,
        tooltipSize.h,
      )
    : { top: window.innerHeight / 2 - 100, left: window.innerWidth / 2 - 160, transformOrigin: 'center' };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999]"
      role="dialog"
      aria-modal="true"
      aria-label={`Panduan langkah ${step + 1} dari ${STEPS.length}`}
    >
      {/* SVG mask backdrop */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ width: '100vw', height: '100vh' }}
      >
        <defs>
          <mask id="tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={spotX}
                y={spotY}
                width={spotW}
                height={spotH}
                rx={14}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.72)"
          mask="url(#tour-mask)"
        />
      </svg>

      {/* Spotlight border ring */}
      {targetRect && (
        <div
          className="absolute pointer-events-none rounded-[14px] ring-4 ring-indigo-400 ring-offset-0"
          style={{
            top: spotY,
            left: spotX,
            width: spotW,
            height: spotH,
            boxShadow: '0 0 0 4px rgba(99,102,241,0.5), 0 0 24px 4px rgba(99,102,241,0.35)',
          }}
        />
      )}

      {/* Clickable backdrop overlay (for skip by clicking outside) */}
      <div className="absolute inset-0" onClick={finish} />

      {/* Tooltip card */}
      <div
        ref={tooltipRef}
        className="absolute bg-white rounded-2xl shadow-2xl p-6 flex flex-col gap-4"
        style={{
          top: tooltipPos.top,
          left: tooltipPos.left,
          width: 'min(340px, calc(100vw - 32px))',
          zIndex: 10,
          transformOrigin: tooltipPos.transformOrigin,
          animation: 'tourFadeIn 0.25s ease',
        }}
        onClick={e => e.stopPropagation()}
        role="document"
      >
        {/* Step indicator + close */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-indigo-600 w-6' : 'bg-slate-200 w-2'}`}
              />
            ))}
          </div>
          <button
            onClick={finish}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Lewati panduan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex items-start gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl shrink-0">
            {current.icon}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-1 leading-snug">{current.title}</h3>
            <p className="text-slate-600 leading-relaxed">{current.description}</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            onClick={goPrev}
            disabled={step === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px]"
            aria-label="Langkah sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali
          </button>

          <span className="text-slate-400 shrink-0">
            {step + 1} / {STEPS.length}
          </span>

          <button
            onClick={goNext}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-sm min-h-[44px]"
            aria-label={step === STEPS.length - 1 ? 'Selesai panduan' : 'Langkah berikutnya'}
          >
            {step === STEPS.length - 1 ? 'Mulai!' : 'Lanjut'}
            {step < STEPS.length - 1 && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes tourFadeIn {
          from { opacity: 0; transform: scale(0.94); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>,
    document.body,
  );
};
