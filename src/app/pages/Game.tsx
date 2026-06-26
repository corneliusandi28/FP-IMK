import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate, useBlocker } from 'react-router';
import { useAppContext, Difficulty } from '../context/AppContext';
import {
  Star, Heart, Moon, Sun, Cloud, Zap, Music, Camera,
  Coffee, Anchor, Bell, Trophy, Home, Smile, User, Check, RefreshCcw, MousePointerClick
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

const ALL_ICONS = [
  { icon: Star, label: 'Bintang' },
  { icon: Heart, label: 'Hati' },
  { icon: Moon, label: 'Bulan' },
  { icon: Sun, label: 'Matahari' },
  { icon: Cloud, label: 'Awan' },
  { icon: Zap, label: 'Petir' },
  { icon: Music, label: 'Musik' },
  { icon: Camera, label: 'Kamera' },
  { icon: Coffee, label: 'Kopi' },
  { icon: Anchor, label: 'Jangkar' },
  { icon: Bell, label: 'Lonceng' },
  { icon: Trophy, label: 'Piala' },
  { icon: Home, label: 'Rumah' },
  { icon: Smile, label: 'Senyum' },
  { icon: User, label: 'Orang' },
  { icon: Check, label: 'Centang' }
];

interface Card {
  id: string;
  iconId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export const Game: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addResult, recommendedDifficulty } = useAppContext();
  
  const difficultyStr = searchParams.get('difficulty') || recommendedDifficulty;
  const difficulty = (['easy', 'medium', 'hard'].includes(difficultyStr) ? difficultyStr : 'easy') as Difficulty;

  // Game configuration
  const config = useMemo(() => {
    switch (difficulty) {
      case 'hard': return { pairs: 10, cols: 'grid-cols-4 sm:grid-cols-5' }; // 20 cards
      case 'medium': return { pairs: 8, cols: 'grid-cols-4' }; // 16 cards
      case 'easy': default: return { pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' }; // 12 cards
    }
  }, [difficulty]);

  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPreparing, setIsPreparing] = useState(true);
  const [countdown, setCountdown] = useState(3);

  // Block navigation when game is in progress
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !isGameOver && !isPreparing && currentLocation.pathname !== nextLocation.pathname
  );

  // Initialize Game
  const initGame = useCallback(() => {
    const selectedIcons = [...ALL_ICONS].sort(() => 0.5 - Math.random()).slice(0, config.pairs);
    const gameCards = [...selectedIcons, ...selectedIcons]
      .sort(() => 0.5 - Math.random())
      .map((IconItem, index) => ({
        id: `card-${index}`,
        iconId: ALL_ICONS.indexOf(IconItem),
        isFlipped: false,
        isMatched: false,
      }));
    
    setCards(gameCards);
    setFlippedIndices([]);
    setMoves(0);
    setStartTime(null);
    setElapsedMs(0);
    setIsGameOver(false);
    setScore(0);
    setIsPreparing(true);
    setCountdown(3);
  }, [config.pairs]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // Countdown Timer
  useEffect(() => {
    if (!isPreparing) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(c => c - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsPreparing(false);
        setStartTime(Date.now());
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isPreparing, countdown]);

  // Timer
  useEffect(() => {
    if (!startTime || isGameOver) return;
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startTime);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isGameOver]);

  // Game Logic
  const handleCardClick = (index: number) => {
    // Prevent interaction if game over, preparing, card already flipped/matched, or 2 cards already flipped
    if (isGameOver || isPreparing || cards[index].isFlipped || cards[index].isMatched || flippedIndices.length >= 2) {
      return;
    }

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      setMoves(m => m + 1);
      const [firstIndex, secondIndex] = newFlippedIndices;
      
      if (newCards[firstIndex].iconId === newCards[secondIndex].iconId) {
        // Match!
        setTimeout(() => {
          setCards(prev => {
            const updated = [...prev];
            updated[firstIndex].isMatched = true;
            updated[secondIndex].isMatched = true;
            return updated;
          });
          setFlippedIndices([]);
          checkWinCondition(newCards);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => {
            const updated = [...prev];
            updated[firstIndex].isFlipped = false;
            updated[secondIndex].isFlipped = false;
            return updated;
          });
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  const checkWinCondition = (currentCards: Card[]) => {
    // Note: the currentCards state passed here might not have isMatched updated yet for the very last pair,
    // so we count pairs flipped + previously matched. Actually simpler to check if all except the current 2 are matched.
    const matchedCount = currentCards.filter(c => c.isMatched).length;
    // +2 because the current matching pair isn't marked isMatched yet in this specific check timing
    if (matchedCount + 2 === currentCards.length) {
      setIsGameOver(true);
      const timeSec = elapsedMs / 1000;
      // Basic score calculation: base + (pairs * 100) - (moves * 10) - (timeSec * 2)
      // Different multipliers for difficulty
      const diffMultiplier = difficulty === 'hard' ? 2 : difficulty === 'medium' ? 1.5 : 1;
      const calculatedScore = Math.max(100, Math.floor((1000 * diffMultiplier) - (moves * 15) - (timeSec * 5)));
      
      setScore(calculatedScore);
      addResult({
        score: calculatedScore,
        difficulty,
        timeMs: elapsedMs,
        moves: moves + 1 // +1 for the last move
      });
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col items-center">

      {/* HUD */}
      <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-6 flex justify-between items-center px-6">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Level</p>
          <p className="font-semibold text-indigo-600 capitalize">{difficulty}</p>
        </div>
        <div className="text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Waktu</p>
          <p className="font-mono text-xl font-bold text-slate-800">{formatTime(elapsedMs)}</p>
        </div>
        <div className="text-right">
          <p className="flex items-center justify-end gap-1 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <MousePointerClick className="w-3 h-3" />
            Kartu Dibuka
          </p>
          <p className="font-mono text-xl font-bold text-slate-800">{moves}</p>
        </div>
      </div>

      {/* Game Grid */}
      <div className={twMerge("grid gap-4 sm:gap-6 w-full max-w-2xl px-2 relative", config.cols)}>
        {isPreparing && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-full w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center shadow-xl animate-in zoom-in duration-300">
              <span className="text-4xl sm:text-6xl font-black text-indigo-600">
                {countdown > 0 ? countdown : 'Mulai!'}
              </span>
            </div>
          </div>
        )}

        {cards.map((card, index) => {
          if (isPreparing) {
            return (
              <div 
                key={`skeleton-${index}`}
                className="relative aspect-square w-full rounded-xl bg-slate-200 animate-pulse min-h-[44px]"
                aria-label="Memuat kartu"
              />
            )
          }

          const IconItem = ALL_ICONS[card.iconId];
          const IconComponent = IconItem.icon;
          const iconLabel = IconItem.label;
          return (
            <button
              key={card.id}
              onClick={() => handleCardClick(index)}
              className={twMerge(
                "relative aspect-square w-full rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-indigo-500 transition-all duration-300 transform min-h-[44px]",
                card.isFlipped || card.isMatched 
                  ? "bg-white border-2 border-indigo-100 shadow-sm" 
                  : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 shadow-md",
                card.isMatched && "opacity-60 scale-95"
              )}
              aria-label={card.isFlipped || card.isMatched ? `Kartu terbuka: ${iconLabel}` : "Buka kartu"}
              disabled={card.isFlipped || card.isMatched || isGameOver}
            >
              <div className={twMerge(
                "absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 p-1 sm:p-2",
                card.isFlipped || card.isMatched ? "opacity-100" : "opacity-0"
              )}>
                <IconComponent className="w-2/5 h-2/5 text-indigo-600" />
                <span className="text-[10px] sm:text-xs font-bold text-slate-700 mt-1 sm:mt-2 truncate w-full text-center">
                  {iconLabel}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Game Over Modal overlay */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-6 animate-in zoom-in-95 duration-500">
            <div className="mx-auto w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Luar Biasa!</h2>
              <p className="text-slate-600">Anda berhasil menyelesaikan tantangan level {difficulty}.</p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Skor Akhir</p>
                <p className="text-2xl font-bold text-indigo-600">{score}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Waktu</p>
                <p className="text-2xl font-bold text-slate-800">{formatTime(elapsedMs)}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={initGame}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-colors min-h-[44px]"
              >
                <RefreshCcw className="w-5 h-5" />
                <span>Main Lagi</span>
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 px-6 py-3 rounded-xl font-bold transition-colors min-h-[44px]"
              >
                <Home className="w-5 h-5" />
                <span>Kembali ke Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={blocker.state === 'blocked'} onOpenChange={(open) => !open && blocker.reset?.()}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-slate-900">
              Keluar dari Permainan?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600 text-base">
              Progres permainan Anda saat ini akan hilang dan tidak dapat dikembalikan. Apakah Anda yakin ingin keluar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-[44px] px-4 py-2" onClick={() => blocker.reset?.()}>
              Lanjut Main
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => blocker.proceed?.()}
              className="min-h-[44px] px-4 py-2 bg-red-600 hover:bg-red-700 text-white"
            >
              Ya, Keluar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
