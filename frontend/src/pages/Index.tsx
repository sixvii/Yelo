import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Dashboard = lazy(() => import('./Dashboard'));

export default function Index() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="animate-pulse text-primary text-xl font-semibold">Yello</div>
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
