import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '../supabaseClient';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { Brain, LogIn, UserPlus, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

// ── Validation helpers ──────────────────────────────────────────────────────

function validateName(v: string) {
  if (!v.trim()) return 'Nama lengkap wajib diisi.';
  if (v.trim().length < 2) return 'Nama minimal 2 karakter.';
  if (v.trim().length > 60) return 'Nama terlalu panjang (maks. 60 karakter).';
  return '';
}

function validateEmail(v: string) {
  if (!v.trim()) return 'Alamat email wajib diisi.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Format email tidak valid. Contoh: nama@email.com';
  return '';
}

function validatePassword(v: string, isRegister: boolean) {
  if (!v) return 'Kata sandi wajib diisi.';
  if (isRegister) {
    if (v.length < 8) return 'Kata sandi minimal 8 karakter.';
    if (!/[A-Z]/.test(v)) return 'Tambahkan minimal 1 huruf kapital (A–Z).';
    if (!/[0-9]/.test(v)) return 'Tambahkan minimal 1 angka (0–9).';
  } else {
    if (v.length < 6) return 'Kata sandi minimal 6 karakter.';
  }
  return '';
}

// ── Password strength ───────────────────────────────────────────────────────

function passwordStrength(v: string): { score: number; label: string; color: string } {
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[A-Z]/.test(v)) score++;
  if (/[0-9]/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  if (score <= 1) return { score, label: 'Lemah', color: 'bg-red-400' };
  if (score <= 2) return { score, label: 'Cukup', color: 'bg-amber-400' };
  if (score <= 3) return { score, label: 'Baik', color: 'bg-blue-400' };
  return { score, label: 'Kuat', color: 'bg-emerald-500' };
}

// ── Field component ─────────────────────────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error: string;
  touched: boolean;
  placeholder?: string;
  autoComplete?: string;
  suffix?: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({
  id, label, type = 'text', value, onChange, onBlur, error, touched, placeholder, autoComplete, suffix
}) => {
  const hasError = touched && !!error;
  const isOk = touched && !error && value.length > 0;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className={[
            'w-full min-h-[44px] px-4 rounded-xl border focus:outline-none focus:ring-2 transition-colors',
            suffix ? 'pr-12' : '',
            hasError
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : isOk
              ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-400'
              : 'border-slate-300 focus:ring-indigo-500',
          ].join(' ')}
        />
        {/* status icon or custom suffix */}
        {suffix ? (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{suffix}</div>
        ) : isOk ? (
          <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500 pointer-events-none" />
        ) : hasError ? (
          <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400 pointer-events-none" />
        ) : null}
      </div>

      {hasError && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-red-600">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

// ── Main component ──────────────────────────────────────────────────────────

export const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // field values
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // touched state (show errors only after interaction)
  const [touched, setTouched] = useState({ name: false, email: false, password: false });

  const errors = {
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password, !isLogin),
  };

  const strength = passwordStrength(password);

  const touchAll = () => setTouched({ name: true, email: true, password: true });

  const switchMode = () => {
    setIsLogin(v => !v);
    setTouched({ name: false, email: false, password: false });
    setName(''); setEmail(''); setPassword('');
  };

  const isFormValid = isLogin
    ? !errors.email && !errors.password
    : !errors.name && !errors.email && !errors.password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    touchAll();
    if (!isFormValid) return;

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/');
      } else {
        const res = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-3b5d2bd3/signup`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, password, name }),
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Gagal mendaftar');
        }
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        toast.success('Akun berhasil dibuat!');
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Terjadi kesalahan saat autentikasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
        {/* Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
            <Brain className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">BrainSpark</h1>
          <p className="text-slate-600">Latih kemampuan kognitif Anda setiap hari.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Name — register only */}
          {!isLogin && (
            <Field
              id="name"
              label="Nama Lengkap"
              value={name}
              onChange={v => { setName(v); if (touched.name) setTouched(t => ({ ...t, name: true })); }}
              onBlur={() => setTouched(t => ({ ...t, name: true }))}
              error={errors.name}
              touched={touched.name}
              placeholder="Contoh: Budi Santoso"
              autoComplete="name"
            />
          )}

          {/* Email */}
          <Field
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={v => { setEmail(v); if (touched.email) setTouched(t => ({ ...t, email: true })); }}
            onBlur={() => setTouched(t => ({ ...t, email: true }))}
            error={errors.email}
            touched={touched.email}
            placeholder="nama@email.com"
            autoComplete="email"
          />

          {/* Password */}
          <div>
            <Field
              id="password"
              label="Kata Sandi"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={v => { setPassword(v); if (touched.password) setTouched(t => ({ ...t, password: true })); }}
              onBlur={() => setTouched(t => ({ ...t, password: true }))}
              error={errors.password}
              touched={touched.password}
              placeholder={!isLogin ? 'Min. 8 karakter, 1 huruf kapital, 1 angka' : 'Masukkan kata sandi'}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              suffix={
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="text-slate-400 hover:text-slate-600 transition min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              }
            />

            {/* Password strength bar — register only */}
            {!isLogin && password.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        i <= strength.score ? strength.color : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-xs font-medium ${
                  strength.score <= 1 ? 'text-red-500' :
                  strength.score <= 2 ? 'text-amber-500' :
                  strength.score <= 3 ? 'text-blue-500' : 'text-emerald-600'
                }`}>
                  Kekuatan kata sandi: {strength.label}
                </p>
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white min-h-[44px] rounded-xl font-bold transition-colors disabled:opacity-70 mt-6"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isLogin ? (
              <>
                <LogIn className="w-5 h-5" />
                <span>Masuk</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Daftar</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-600">
            {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button
              type="button"
              onClick={switchMode}
              className="text-indigo-600 font-bold hover:underline min-h-[44px] px-2"
            >
              {isLogin ? 'Daftar di sini' : 'Masuk di sini'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
