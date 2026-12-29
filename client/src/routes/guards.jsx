// These only decide what to show. The API checks every request again.
import { Navigate, Outlet, useLocation } from 'react-router';
import { homeFor } from '../components/layout/navigation.js';
import { Loading } from '../components/ui/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function RequireRole({ roles }) {
  const { user, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

// Login and register. Once logged in, people continue to the page they came from.
export function GuestOnly() {
  const { user, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <Loading />;
  if (user) return <Navigate to={location.state?.from ?? homeFor(user)} replace />;
  return <Outlet />;
}
