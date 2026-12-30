import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { ROLE_LABELS } from '../utils/permissions';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export function RequirePermission({ permission, children }) {
  const { user, can } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!can(permission)) {
    return (
      <Card className="mx-auto max-w-xl text-center py-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/25 text-primary-dark">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-primary-dark">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-ink/80">
          Peran Anda saat ini (<strong>{ROLE_LABELS[user.role] || user.role}</strong>) tidak memiliki hak akses untuk membuka halaman ini.
        </p>
        <Button to="/admin" variant="primary" size="sm" className="mt-5">
          Kembali ke Dashboard
        </Button>
      </Card>
    );
  }

  return children;
}
