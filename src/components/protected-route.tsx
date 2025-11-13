
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowedRoles: string[];
};

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return; // Wait until authentication state is determined
    }

    if (!user) {
      // If no user, redirect to login
      router.push('/');
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      // If user's role is not allowed, redirect to dashboard
      router.push('/dashboard');
    }
  }, [user, loading, router, allowedRoles]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    // Render nothing or a loading spinner while checking auth
    return (
        <div className="flex items-center justify-center h-full">
            <p>Loading...</p>
        </div>
    );
  }

  return <>{children}</>;
}
