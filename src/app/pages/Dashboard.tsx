import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, TrendingUp, Award, Clock } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { GuidedTour, TOUR_STORAGE_KEY } from '../components/GuidedTour';

export const Dashboard: React.FC = () => {
  const { history, recommendedDifficulty } = useAppContext();
  const navigate = useNavigate();
  const [showTour, setShowTour] = useState(() => !localStorage.getItem(TOUR_STORAGE_KEY));

  const chartData = useMemo(() => {
    // Group history by date (last 7 days)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
      
      const dayHistory = history.filter(h => {
        const hDate = new Date(h.date);
        hDate.setHours(0, 0, 0, 0);
        return hDate.getTime() === d.getTime();
      });

      const maxScore = dayHistory.length > 0 
        ? Math.max(...dayHistory.map(h => h.score))
        : 0; // Or keep null for breaks in chart

      data.push({
        name: dateString,
        score: maxScore
      });
    }
    return data;
  }, [history]);

  const stats = useMemo(() => {
    if (history.length === 0) return { bestScore: 0, totalGames: 0, totalTime: 0 };
    const bestScore = Math.max(...history.map(h => h.score));
    const totalGames = history.length;
    const totalTimeMs = history.reduce((acc, h) => acc + h.timeMs, 0);
    return { bestScore, totalGames, totalTime: Math.round(totalTimeMs / 60000) };
  }, [history]);

  const handleQuickBoost = () => {
    navigate(`/game?difficulty=${recommendedDifficulty}`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
      {showTour && <GuidedTour onDone={() => setShowTour(false)} />}

      {/* Welcome & CTA Section */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Selamat Datang Kembali!</h1>
          <p className="text-slate-600 mb-4 max-w-md">
            Latih kemampuan memori Anda hari ini. Sesi rekomendasi telah disiapkan khusus untuk menyesuaikan dengan level kognitif Anda.
          </p>
          <div id="tour-difficulty" className="flex flex-wrap gap-3 justify-center md:justify-start">
            <button
              onClick={() => navigate('/game?difficulty=easy')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition border border-indigo-100 min-h-[44px]"
            >
              Mudah (3x4)
            </button>
            <button
              onClick={() => navigate('/game?difficulty=medium')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition border border-indigo-100 min-h-[44px]"
            >
              Sedang (4x4)
            </button>
            <button
              onClick={() => navigate('/game?difficulty=hard')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition border border-indigo-100 min-h-[44px]"
            >
              Sulit (4x5)
            </button>
          </div>
        </div>

        <button
          id="tour-quickboost"
          onClick={handleQuickBoost}
          className="w-full md:w-auto flex flex-col items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02] active:scale-95 shadow-md min-h-[56px] shrink-0"
          aria-label="Mulai Quick Brain Boost"
        >
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 fill-current" />
            <span>Quick Brain Boost</span>
          </div>
          <span className="text-xs text-indigo-200 font-medium tracking-wide">(Rekomendasi Level: {recommendedDifficulty})</span>
        </button>
      </section>

      {/* Stats Cards */}
      <section id="tour-stats" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-lg">
            <Award className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Skor Tertinggi</p>
            <p className="text-2xl font-bold text-slate-900">{stats.bestScore}</p>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Sesi</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalGames}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-100 p-3 rounded-lg">
            <Clock className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Waktu Latihan</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalTime} mnt</p>
          </div>
        </div>
      </section>

      {/* Progress Chart */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">Perkembangan Kognitif (7 Hari)</h2>
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-5">
            {/* Ilustrasi SVG inline */}
            <svg width="160" height="120" viewBox="0 0 160 120" fill="none" aria-hidden="true">
              {/* Grid lines */}
              {[20, 45, 70, 95].map(y => (
                <line key={y} x1="24" y1={y} x2="148" y2={y} stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 3" />
              ))}
              {/* Axes */}
              <line x1="24" y1="10" x2="24" y2="100" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
              <line x1="24" y1="100" x2="148" y2="100" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
              {/* Dotted placeholder line */}
              <polyline
                points="40,88 65,78 90,68 115,58 140,48"
                stroke="#c7d2fe"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Empty dots */}
              {[[40,88],[65,78],[90,68],[115,58],[140,48]].map(([cx,cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="5" fill="white" stroke="#a5b4fc" strokeWidth="2" />
              ))}
              {/* Question mark bubble */}
              <circle cx="80" cy="55" r="18" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
              <text x="80" y="61" textAnchor="middle" fill="#6366f1" fontSize="18" fontWeight="bold">?</text>
            </svg>

            <div className="text-center space-y-1">
              <p className="font-semibold text-slate-700">Belum ada data latihan</p>
              <p className="text-slate-500 max-w-xs">
                Grafik perkembangan kognitif Anda akan muncul setelah menyelesaikan sesi pertama.
              </p>
            </div>

            <button
              onClick={handleQuickBoost}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-sm min-h-[44px] hover:scale-[1.02] active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              Mulai latihan pertama kamu
            </button>
          </div>
        ) : (
          <div className="h-72 w-full min-h-[288px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={288} minWidth={0}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 14 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 14 }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff' }}
                  name="Skor Maksimal"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

    </div>
  );
};
