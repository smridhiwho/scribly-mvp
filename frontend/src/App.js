import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import AuthScreen from './components/AuthScreen';
import InputScreen from './components/InputScreen';
import FeedScreen from './components/FeedScreen';
import SettingsScreen from './components/SettingsScreen';

function App() {
  const [session, setSession] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('input');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentScreen === 'input' && (
        <InputScreen 
          userId={session.user.id}
          onNavigate={setCurrentScreen}
        />
      )}
      {currentScreen === 'feed' && (
        <FeedScreen 
          userId={session.user.id}
          onNavigate={setCurrentScreen}
        />
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen 
          userId={session.user.id}
          onNavigate={setCurrentScreen}
        />
      )}
    </div>
  );
}

export default App;
