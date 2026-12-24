import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(role)) {
    return (
      <div className="max-w-lg mx-auto mt-16 p-8 bg-white border border-stone-200 rounded-2xl text-center shadow-soft">
        <h2 className="text-xl font-bold text-slate-900">Access restricted</h2>
        <p className="text-sm text-slate-600 mt-2">
          Your current role (<strong>{role}</strong>) does not have permission to view this page.
        </p>
      </div>
    );
  }

  return children;
}
