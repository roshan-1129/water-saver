import React from 'react';
import { useAuth } from './hooks/useAuth';
import AuthPage from './components/AuthPage';
import AppLayout from './components/AppLayout';

const App: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-aqua-deep text-white">
        <div className="text-2xl font-bold animate-pulse">💧 Loading Water Saver AI...</div>
      </div>
    );
  }

  return user ? <AppLayout /> : <AuthPage />;
};

export default App;