import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import AppCore from './components/AppCore';
import ChatBot from './components/ChatBot';
import { Language, Theme, AppPhase, UserPreferences } from './types';
import { supabase } from './services/supabaseClient';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('IT');
  const [theme, setTheme] = useState<Theme>('light');
  const [phase, setPhase] = useState<AppPhase>('landing');
  const [userPrefs, setUserPrefs] = useState<UserPreferences | null>(null);

  // Chat State lifted to App level so AppCore can trigger it
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatTrigger, setChatTrigger] = useState(0);

  // Apply theme to body
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
    
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#111827'; // Tailwind gray-900
    } else if (theme === 'deepBlue') {
      root.classList.add('dark'); // Deep blue also generally uses dark text styles
      document.body.style.backgroundColor = '#0f172a'; // Tailwind slate-900
    } else {
      document.body.style.backgroundColor = '#ffffff';
    }
  }, [theme]);

  // Auth Listener
  useEffect(() => {
    if (!supabase) return;

    // Check active session immediately on load (handles #access_token parsing)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        handleSessionFound(session);
      }
    });

    // Listen for auth changes (e.g. when user clicks email link and comes back)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        handleSessionFound(session);
      } else {
        setPhase('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSessionFound = (session: any) => {
    setPhase('app');
    setUserPrefs({ 
      email: session.user.email || '', 
      marketingConsent: false 
    });
    
    // Clean up the URL hash (remove access_token) to keep the address bar clean
    // and prevent issues if the user refreshes the page
    if (window.location.hash && window.location.hash.includes('access_token')) {
        window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleUnlock = (prefs: UserPreferences) => {
    // Fallback for manual unlock if needed (e.g. offline mode)
    setUserPrefs(prefs);
    setPhase('app');
  };

  const handleHelpRequest = () => {
    setIsChatOpen(true);
    setChatTrigger(prev => prev + 1);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300
      ${theme === 'deepBlue' ? 'text-slate-200' : 'text-gray-900 dark:text-gray-100'}
    `}>
      <Header
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        setTheme={setTheme}
      />

      <main>
        {phase === 'landing' ? (
          <LandingPage
            language={language}
            theme={theme}
            onUnlock={handleUnlock}
          />
        ) : (
          <AppCore
            language={language}
            theme={theme}
            onHelpRequest={handleHelpRequest}
          />
        )}
      </main>

      {/* Render ChatBot ONLY when in 'app' phase */}
      {phase === 'app' && (
        <ChatBot 
          language={language}
          theme={theme}
          phase={phase}
          isOpen={isChatOpen}
          setIsOpen={setIsChatOpen}
          triggerHelp={chatTrigger}
        />
      )}
      
      {/* Tailwind global animations check */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slide-in {
            from { transform: translateX(-20px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-slide-up { animation: slide-up 0.4s ease-out; }
        .animate-slide-in { animation: slide-in 0.5s ease-out; }
      `}</style>
    </div>
  );
};

export default App;