import { Navigate, Route, Routes } from "react-router-dom";
import EditProfileModal from "@/features/profile/components/EditProfileModal";
import Chat from "@/features/chat/pages/ChatPage";
import Login from "@/features/auth/pages/LoginPage";
import Register from "@/features/auth/pages/RegisterPage";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";
import ToastContainer from "@/components/toast/ToastContainer";
import useSocketEvents from "@/hooks/useSocketEvent";
import GuestRoute from "@/routes/GuestRoute";
import { useAuth } from "@/context/AuthContext";
import FullPageLoader from "@/components/feedback/FullPageLoader";
import NotFoundPage from "@/components/feedback/NotFoundPage";
import OfflinePage from "@/components/feedback/OfflinePage";

const ProtectedRoute = ({ children }) => {
  const { authUser, isLoading, isOnline } = useAuth();
  
  if (!isOnline) {
    return <Navigate to="/offline" replace />;
  }
  
  if (isLoading) {
    return <FullPageLoader />;
  }
  
  if (!authUser) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
    useSocketEvents();
  return (
    <>
      <Routes>
        <Route path="/" element={
        <ProtectedRoute>
          <Chat />
        </ProtectedRoute>
      } />
        <Route path="/register" element={ <GuestRoute><Register /></GuestRoute> } />
        <Route path="/login" element={ <GuestRoute><Login /></GuestRoute> } />
        <Route path="/forgot-password" element={ <GuestRoute><ForgotPasswordPage /></GuestRoute> } />
        <Route path="/reset-password/:token" element={ <GuestRoute><ResetPasswordPage /></GuestRoute> } />
        <Route path="/modal" element={<EditProfileModal />} />
        <Route path="/offline" element={<OfflinePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer />
    </>
  );
}

export default App;
