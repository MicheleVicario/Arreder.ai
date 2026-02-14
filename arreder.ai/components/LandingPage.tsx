import React, { useState } from 'react';
import { Language, Theme, UserPreferences } from '../types';
import { ArrowRight, Check, Sparkles, Lock, Camera, Palette, Loader2, Mail, RefreshCw } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface LandingPageProps {
  language: Language;
  theme: Theme;
  onUnlock: (prefs: UserPreferences) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ language, theme, onUnlock }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [gdpr, setGdpr] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = {
    heroTitle: language === 'IT' ? 'Il Tuo Interior Designer Personale AI' : 'Your Personal AI Interior Designer',
    heroSub: language === 'IT' 
      ? 'Trasforma una foto o un\'idea in una stanza da sogno con un solo click. Arredamento fotorealistico e link per l\'acquisto.' 
      : 'Transform a photo or idea into a dream room with just one click. Photorealistic furnishing and shopping links.',
    cta: language === 'IT' ? 'Inizia a Progettare' : 'Start Designing',
    features: {
      photo: language === 'IT' ? 'Analisi Foto' : 'Photo Analysis',
      ai: language === 'IT' ? 'AI Generativa' : 'Generative AI',
      shop: language === 'IT' ? 'Shopping Diretto' : 'Direct Shopping',
    },
    modal: {
      title: language === 'IT' ? 'Sblocca Arreder.ai' : 'Unlock Arreder.ai',
      email: 'Email',
      gdpr: language === 'IT' ? 'Accetto il trattamento dei dati (GDPR)' : 'I accept data processing (GDPR)',
      marketing: language === 'IT' ? 'Voglio ricevere offerte esclusive (Marketing)' : 'I want to receive exclusive offers (Marketing)',
      unlock: language === 'IT' ? 'Accedi alla Beta' : 'Access Beta',
      required: language === 'IT' ? 'Campo obbligatorio' : 'Required field',
      saving: language === 'IT' ? 'Salvataggio...' : 'Saving...',
      dbError: language === 'IT' ? 'Errore di connessione. Riprova.' : 'Connection error. Please try again.',
    },
    desc: {
      title: language === 'IT' ? 'Come Funziona' : 'How It Works',
      p1: language === 'IT' 
        ? 'Arreder.ai utilizza modelli di intelligenza artificiale avanzati per comprendere lo spazio, la luce e il tuo stile personale. Non usiamo template predefiniti.' 
        : 'Arreder.ai uses advanced AI models to understand space, lighting, and your personal style. We do not use predefined templates.',
      p2: language === 'IT'
        ? 'Carica una foto o descrivi i tuoi desideri. L\'IA genererà una descrizione architettonica professionale e ti fornirà una lista della spesa su misura.'
        : 'Upload a photo or describe your wishes. The AI will generate a professional architectural description and provide a custom shopping list.'
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !gdpr) {
      setError(t.modal.required);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (supabase) {
        // 1. Save to 'leads' table (Data Collection)
        const { error: dbError } = await supabase
          .from('leads')
          .insert([
            { 
              email: email, 
              gdpr_consent: gdpr,
              marketing_consent: marketing
            }
          ]);
        
        if (dbError) {
           console.error("Lead insertion error:", dbError);
           // Nota: Non blocchiamo l'accesso se il salvataggio fallisce per motivi tecnici minori,
           // ma logghiamo l'errore.
        }
      }

      // 2. Unlock App directly (No Email Verification)
      onUnlock({ email, marketingConsent: marketing });

    } catch (err: any) {
      console.error(err);
      setError(t.modal.dbError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getThemeClasses = () => {
    if (theme === 'deepBlue') return 'text-blue-100';
    if (theme === 'dark') return 'text-gray-300';
    return 'text-gray-600';
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] animate-fade-in">
      {/* Hero Section */}
      <section className={`flex-1 flex flex-col items-center justify-center text-center px-4 py-12 sm:py-20
        ${theme === 'deepBlue' ? 'bg-gradient-to-b from-[#0f172a] to-[#1e293b]' : ''}
      `}>
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 font-medium text-sm">
            <Sparkles size={16} />
            <span>AI Powered Design V2.0</span>
          </div>
          
          <h1 className={`text-4xl sm:text-6xl font-extrabold tracking-tight mb-4
            ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}
          `}>
            {t.heroTitle}
          </h1>
          
          <p className={`text-lg sm:text-xl max-w-2xl mx-auto ${getThemeClasses()}`}>
            {t.heroSub}
          </p>

          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-indigo-600 rounded-full hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
          >
            {t.cta}
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12">
            {[
              { icon: Camera, text: t.features.photo },
              { icon: Sparkles, text: t.features.ai },
              { icon: Palette, text: t.features.shop }
            ].map((f, i) => (
              <div key={i} className={`p-4 rounded-2xl border backdrop-blur-sm
                ${theme === 'deepBlue' 
                  ? 'border-blue-800 bg-blue-900/30' 
                  : 'border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50'
                }`}
              >
                <f.icon className="w-8 h-8 mx-auto mb-3 text-indigo-500" />
                <p className={`font-semibold ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Description Section */}
      <section className={`py-16 px-4 
        ${theme === 'deepBlue' ? 'bg-[#0B1120]' : 'bg-gray-50 dark:bg-gray-900'}
      `}>
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className={`text-3xl font-bold ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
            {t.desc.title}
          </h2>
          <p className={`text-lg leading-relaxed ${getThemeClasses()}`}>
            {t.desc.p1}
          </p>
          <p className={`text-lg leading-relaxed ${getThemeClasses()}`}>
            {t.desc.p2}
          </p>
        </div>
      </section>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className={`w-full max-w-md p-8 rounded-2xl shadow-2xl transform transition-all scale-100
             ${theme === 'deepBlue' ? 'bg-slate-800 border border-slate-700' : 'bg-white dark:bg-gray-800'}
          `}>
            
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-2xl font-bold ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                {t.modal.title}
              </h3>
              <button 
                onClick={() => !isSubmitting && setIsModalOpen(false)} 
                className="text-gray-400 hover:text-gray-500"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-700 dark:text-gray-300'}`}>
                  {t.modal.email}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-opacity
                    ${theme === 'deepBlue' 
                      ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' 
                      : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white'
                    }
                    ${isSubmitting ? 'opacity-50' : ''}
                  `}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="gdpr"
                  checked={gdpr}
                  disabled={isSubmitting}
                  onChange={(e) => setGdpr(e.target.checked)}
                  className="mt-1 w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 disabled:opacity-50"
                />
                <label htmlFor="gdpr" className={`text-sm cursor-pointer ${theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-600 dark:text-gray-300'}`}>
                  {t.modal.gdpr} <span className="text-red-500">*</span>
                </label>
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="marketing"
                  checked={marketing}
                  disabled={isSubmitting}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 disabled:opacity-50"
                />
                <label htmlFor="marketing" className={`text-sm cursor-pointer ${theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-600 dark:text-gray-300'}`}>
                  {t.modal.marketing}
                </label>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t.modal.saving}
                  </>
                ) : (
                  <>
                    <Lock size={18} />
                    {t.modal.unlock}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;