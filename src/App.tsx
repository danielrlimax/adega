import React, { useState, useEffect } from 'react';
import { CartProvider } from './store/CartContext';
import { AuthProvider, useAuth } from './store/AuthContext';
import StorePage from './components/StorePage';
import AdminPanel from './components/AdminPanel';
import LoginPage from './components/LoginPage';
import { Toaster } from 'react-hot-toast';

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const h = () => setHash(window.location.hash);
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  return hash;
}

const AdminGate: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [, forceUpdate] = useState(0);
  
  useEffect(() => {
    // Force re-render when auth changes
    forceUpdate(n => n + 1);
  }, [isAuthenticated]);
  
  if (!isAuthenticated) return <LoginPage onSuccess={() => forceUpdate(n => n + 1)} />;
  return <AdminPanel />;
};

const App: React.FC = () => {
  const hash = useHash();
  const isAdmin = hash === '#/admin' || hash === '#admin';

  return (
    <AuthProvider>
      <CartProvider>
        <Toaster 
          position="top-center" 
          toastOptions={{
            style: { background: '#262626', color: 'white', border: '1px solid #404040', borderRadius: '8px', fontSize: '14px' },
            success: { iconTheme: { primary: '#d97706', secondary: 'white' } },
            error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
          }} 
        />
        {isAdmin ? <AdminGate /> : <StorePage />}
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
