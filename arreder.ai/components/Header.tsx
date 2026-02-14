import React from 'react';
import { Language, Theme } from '../types';
import { Moon, Sun, Monitor, Languages, Sofa } from 'lucide-react';

interface HeaderProps {
  language: Language;
  setLanguage: (l: Language) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage, theme, setTheme }) => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-opacity-80 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Sofa className={`h-8 w-8 ${theme === 'deepBlue' ? 'text-blue-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
            <span className={`font-bold text-xl tracking-tighter ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
              Arreder.ai
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'IT' ? 'EN' : 'IT')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                ${theme === 'deepBlue' 
                  ? 'bg-blue-900/50 text-blue-100 hover:bg-blue-800' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
              <Languages size={14} />
              {language}
            </button>

            {/* Theme Switcher */}
            <div className={`flex p-1 rounded-full ${theme === 'deepBlue' ? 'bg-blue-900/50' : 'bg-gray-100 dark:bg-gray-800'}`}>
              <button
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-full transition-all ${theme === 'light' ? 'bg-white shadow-sm text-yellow-500' : 'text-gray-400 hover:text-gray-600'}`}
                title="Light"
              >
                <Sun size={14} />
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-full transition-all ${theme === 'dark' ? 'bg-gray-700 text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                title="Dark"
              >
                <Moon size={14} />
              </button>
              <button
                onClick={() => setTheme('deepBlue')}
                className={`p-1.5 rounded-full transition-all ${theme === 'deepBlue' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-blue-400'}`}
                title="Deep Blue"
              >
                <Monitor size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
