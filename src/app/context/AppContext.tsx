import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { projectId } from '../../../utils/supabase/info';
import { useNavigate } from 'react-router';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameResult {
  id: string;
  date: string;
  score: number;
  difficulty: Difficulty;
  timeMs: number;
  moves: number;
}

export interface UserSettings {
  scaleMultiplier: number;
}

interface AppContextType {
  history: GameResult[];
  addResult: (result: Omit<GameResult, 'id' | 'date'>) => void;
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  recommendedDifficulty: Difficulty;
  user: any;
  signOut: () => void;
}

const defaultSettings: UserSettings = {
  scaleMultiplier: 1,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<GameResult[]>([]);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // If we have a user, fetch their data
    if (user) {
      fetchUserData();
    } else {
      // Clear data if logged out
      setHistory([]);
      setSettings(defaultSettings);
      setIsLoaded(true);
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-3b5d2bd3/user/data`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      
      if (res.ok) {
        const { data } = await res.json();
        if (data.history) setHistory(data.history);
        if (data.settings) {
          setSettings(data.settings);
          document.documentElement.style.fontSize = `${16 * data.settings.scaleMultiplier}px`;
        }
      }
    } catch (e) {
      console.error("Failed to load user data", e);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveUserData = async (newHistory: GameResult[], newSettings: UserSettings) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-3b5d2bd3/user/data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          history: newHistory,
          settings: newSettings
        })
      });
    } catch (e) {
      console.error("Failed to save user data", e);
    }
  };

  const addResult = (result: Omit<GameResult, 'id' | 'date'>) => {
    const newResult: GameResult = {
      ...result,
      id: Math.random().toString(),
      date: new Date().toISOString(),
    };
    const newHistory = [...history, newResult];
    setHistory(newHistory);
    saveUserData(newHistory, settings);
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    document.documentElement.style.fontSize = `${16 * updated.scaleMultiplier}px`;
    saveUserData(history, updated);
  };

  const recommendedDifficulty = useMemo(() => {
    if (history.length === 0) return 'easy';
    const recent = history.slice(-5);
    const avgScore = recent.reduce((sum, r) => sum + r.score, 0) / recent.length;
    
    if (avgScore > 2500) return 'hard';
    if (avgScore > 1500) return 'medium';
    return 'easy';
  }, [history]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  if (!isLoaded) return null;

  return (
    <AppContext.Provider value={{ history, addResult, settings, updateSettings, recommendedDifficulty, user, signOut }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};