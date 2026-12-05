import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  AUTH_CHANGE_EVENT, clearAuthSession, getAuthToken, getCurrentUser, getTokenExpiry,
} from '../lib/auth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [token, setToken] = useState(getAuthToken);
  const [result, setResult] = useState<{ token: string; verified: boolean }>();

  useEffect(() => {
    const sync = () => setToken(getAuthToken());
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    sync();
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  useEffect(() => {
    if (!token) return;

    let active = true;
    let timeout: number;
    function checkExpiry() {
      if (!token) return;
      const remaining = getTokenExpiry(token) - Date.now();
      if (remaining <= 0) {
        setToken(getAuthToken());
      } else {
        timeout = window.setTimeout(checkExpiry, Math.min(remaining, 2_147_483_647));
      }
    }
    checkExpiry();

    getCurrentUser(token).then(user => {
      if (!active || getAuthToken() !== token) return;
      if (user) {
        setResult({ token, verified: true });
      } else {
        clearAuthSession();
      }
    }).catch(() => {
      if (active) setResult({ token, verified: false });
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [token]);

  if (!token) {
    const from = location.pathname + location.search + location.hash;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (result?.token !== token) {
    return <p role="status" className="p-6 text-center">Checking your session?</p>;
  }
  if (!result.verified) {
    return <p role="alert" className="p-6 text-center">Could not check your session. Refresh to try again.</p>;
  }

  return <>{children}</>;
}
