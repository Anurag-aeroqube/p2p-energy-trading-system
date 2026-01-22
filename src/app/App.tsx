import { useState } from 'react';
import { LoginPage } from '@/app/components/LoginPage';
import { RegistrationFlow } from '@/app/components/RegistrationFlow';
import  {Dashboard}  from '@/app/components/Dashboard';
import { Toaster } from '@/app/components/ui/sonner';
import { toast } from 'sonner';

type AppState = 'login' | 'register' | 'dashboard';

export default function App() {
  const [appState, setAppState] = useState<AppState>('login');
  const [userData, setUserData] = useState<any>(null);

  const handleLogin = (credentials: any) => {
    // Mock login - in real app, this would authenticate with backend
    const mockUser = {
      fullName: 'Anurag ',
      persona: 'prosumer',
      userType: 'Residential Electricity Buyer & Seller',
      email: credentials.email || 'user@example.com',
      state: 'Maharashtra',
      discom: 'MSEDCL'
    };
    
    setUserData(mockUser);
    setAppState('dashboard');
    toast.success('Login successful!', {
      description: 'Welcome to P2P Energy Trading Platform'
    });
  };

  const handleRegister = () => {
    setAppState('register');
  };

  const handleRegistrationComplete = (formData: any) => {
    // Mock registration - in real app, this would save to backend
    setUserData(formData);
    setAppState('dashboard');
    toast.success('Registration successful!', {
      description: 'Your account has been created. Welcome to the platform!'
    });
  };

  const handleBackToLogin = () => {
    setAppState('login');
  };

  const handleLogout = () => {
    setUserData(null);
    setAppState('login');
    toast.info('Logged out successfully', {
      description: 'See you next time!'
    });
  };

  return (
    <>
      {appState === 'login' && (
        <LoginPage onLogin={handleLogin} onRegister={handleRegister} />
      )}
      
      {appState === 'register' && (
        <RegistrationFlow 
          onComplete={handleRegistrationComplete}
          onBack={handleBackToLogin}
        />
      )}
      
      {appState === 'dashboard' && userData && (
        <Dashboard userData={userData} onLogout={handleLogout} />
      )}
      
      <Toaster />
    </>
  );
}
