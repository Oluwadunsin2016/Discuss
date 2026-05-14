// src/routes/GuestRoute.js
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import FullPageLoader from '@/components/feedback/FullPageLoader';

const GuestRoute = ({ children }) => {
  const { authUser, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (authUser) {
    return <Navigate to="/" replace />; // or '/dashboard' or wherever
  }

  return children;
};

export default GuestRoute;
