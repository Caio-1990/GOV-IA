import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (profile?.perfil === 'admin') {
          navigate('/admin');
        } else {
          navigate('/chat');
        }
      } else {
        navigate('/login');
      }
    }
  }, [user, profile, loading, navigate]);

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#1C1C1E]">
      <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
};

export default Index;