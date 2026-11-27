import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

import AppRoutes from './routes/AppRoutes';
import LoadingSkeleton from './components/common/LoadingSkeleton';
import { applyTheme, useThemeStore } from './store/themeStore';
import { useAuthStore } from './store/authStore';
import { useTicketStore } from './store/ticketStore';

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const isLoading = useAuthStore((state) => state.isLoading);
  const getCurrentUser = useAuthStore((state) => state.getCurrentUser);
  const restored = useRef(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    getCurrentUser();
  }, [getCurrentUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      useAuthStore.getState().clearSession();
      toast.error('Your session has expired. Please sign in again.');
    };

    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (previous.isAuthenticated && !state.isAuthenticated) {
        useTicketStore.getState().reset();
      }
    });

    window.addEventListener('app:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('app:unauthorized', handleUnauthorized);
      unsubscribe();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  return <AppRoutes />;
}
