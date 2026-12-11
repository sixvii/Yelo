import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AuthForm } from '@/components/auth/AuthForm';

export default function Auth() {
  const { user } = useAuth();

  if (user) return <Navigate to="/" replace />;
  return <AuthForm />;
}
