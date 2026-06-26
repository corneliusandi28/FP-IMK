import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Save, Check } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useAppContext();
  const [scale, setScale] = React.useState(settings.scaleMultiplier);

  const handleSave = () => {
    updateSettings({ scaleMultiplier: scale });
    toast.success('Pengaturan berhasil disimpan!', {
      icon: <Check className="w-5 h-5 text-emerald-500" />
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <Toaster position="top-center" />
      
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Pengaturan Aksesibilitas</h1>
        <p className="text-slate-600 mb-8">
          Sesuaikan ukuran teks dan elemen antarmuka agar lebih nyaman digunakan.
        </p>

        <div className="space-y-8">
          {/* Scale Setting */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label htmlFor="scale-slider" className="font-semibold text-slate-900 block">
                Ukuran Teks & Tombol (Zoom)
              </label>
              <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold text-sm">
                {Math.round(scale * 100)}%
              </span>
            </div>
            
            <input
              id="scale-slider"
              type="range"
              min="1"
              max="1.5"
              step="0.25"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              aria-valuemin={1}
              aria-valuemax={1.5}
              aria-valuenow={scale}
            />
            
            <div className="flex justify-between text-sm text-slate-500 font-medium px-1">
              <span>100% (Default)</span>
              <span>125%</span>
              <span>150% (Maksimal)</span>
            </div>

            {/* Preview Box */}
            <div className="mt-6 p-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden">
              <p className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider text-center">Pratinjau Perubahan</p>
              
              <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
                {/* Before (100%) */}
                <div className="flex-1 w-full bg-white p-4 rounded-lg shadow-sm border border-slate-100 opacity-70">
                  <span className="text-xs font-bold text-slate-400 mb-2 block uppercase tracking-wider">Sebelum (100%)</span>
                  <div style={{ fontSize: '16px' }} className="space-y-3">
                    <p className="text-slate-700">Teks ukuran standar.</p>
                    <button 
                      className="bg-slate-200 text-slate-600 px-4 py-2 rounded-lg font-medium min-h-[44px] min-w-[44px] pointer-events-none"
                      aria-hidden="true"
                      tabIndex={-1}
                    >
                      Tombol
                    </button>
                  </div>
                </div>

                {/* Arrow Annotation */}
                <div className="hidden md:flex flex-col items-center justify-center text-indigo-400">
                  <span className="text-xs font-bold mb-1">Perubahan</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>
                <div className="flex md:hidden flex-col items-center justify-center text-indigo-400 rotate-90 my-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>

                {/* After (Current Scale) */}
                <div className="flex-1 w-full bg-white p-4 rounded-lg shadow-md border-2 border-indigo-200 relative">
                  <span className="text-xs font-bold text-indigo-600 mb-2 block uppercase tracking-wider">Sesudah ({Math.round(scale * 100)}%)</span>
                  <div style={{ fontSize: `${16 * scale}px` }} className="space-y-3">
                    <p className="text-slate-900 font-medium">Teks ukuran baru.</p>
                    <button 
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium min-h-[44px] min-w-[44px] pointer-events-none shadow-sm"
                      aria-hidden="true"
                      tabIndex={-1}
                    >
                      Tombol
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold transition-colors min-h-[44px]"
            >
              <Save className="w-5 h-5" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
