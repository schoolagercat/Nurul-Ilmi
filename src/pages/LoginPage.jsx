import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../providers/AuthProvider';
import { useSite } from '../providers/SiteProvider';
import { isSupabaseConfigured } from '../services/supabaseClient';

export default function LoginPage() {
  const { user, login, authLoading, authError } = useAuth();
  const { siteInfo } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Masukkan email dan kata sandi terlebih dahulu.');
      return;
    }
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Gagal masuk. Silakan coba lagi.');
    }
  };

  return (
    <section className="mx-auto max-w-2xl px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="text-center">
        <span className="inline-flex rounded-full bg-soft-green px-4 py-1 text-xs font-bold text-primary-dark">
          Portal Pengelola · Supabase
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-primary-dark sm:text-3xl">
          Masuk ke Mode Admin
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink/80">
          Masuk menggunakan akun Supabase untuk mengelola {siteInfo.nama}.
        </p>
      </div>

      <Card className="mx-auto mt-8 max-w-lg p-6 sm:p-7">
        <h2 className="text-lg font-extrabold text-primary-dark">Masuk dengan Akun</h2>
        <p className="mt-1 text-xs text-ink/70">
          Gunakan email dan kata sandi akun pengelola yang telah diaktifkan.
        </p>

        {(error || authError) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-accent bg-accent/20 p-3.5 text-xs font-semibold text-primary-dark"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error || authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="text-sm font-bold text-primary-dark">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@domain-sekolah.sch.id"
              autoComplete="email"
              required
              className="mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="text-sm font-bold text-primary-dark">
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              required
              className="mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={authLoading || !isSupabaseConfigured}
            className="w-full"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Masuk
          </Button>
        </form>
      </Card>
    </section>
  );
}
