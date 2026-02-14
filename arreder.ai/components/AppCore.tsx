import React, { useState, useRef } from 'react';
import { Language, Theme, DesignRequest, DesignResult } from '../types';
import { generateRoomDesign } from '../services/geminiService';
import { Loader2, Send, ShoppingBag, Ruler, Banknote, PenTool, ExternalLink, Image as ImageIcon, Sparkles, X, Download, Wand2, Search } from 'lucide-react';

interface AppCoreProps {
  language: Language;
  theme: Theme;
  onHelpRequest: () => void;
}

const AppCore: React.FC<AppCoreProps> = ({ language, theme, onHelpRequest }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DesignResult | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<DesignRequest>({
    description: '',
    roomType: '',
    budget: '',
    dimensions: '',
    image: undefined
  });

  const t = {
    title: language === 'IT' ? 'Studio di Progettazione' : 'Design Studio',
    subtitle: language === 'IT' ? 'Descrivi la tua visione, noi la realizziamo.' : 'Describe your vision, we build it.',
    fields: {
      room: language === 'IT' ? 'Che stanza è? (es. Salotto, Cucina)' : 'What room is it? (e.g. Living Room, Kitchen)',
      desc: language === 'IT' ? 'Come vorresti arredarla? Sii descrittivo.' : 'How do you want to furnish it? Be descriptive.',
      budget: language === 'IT' ? 'Budget stimato (€)' : 'Estimated Budget ($/€)',
      dims: language === 'IT' ? 'Misure (Opzionale)' : 'Measurements (Optional)',
      upload: language === 'IT' ? 'Carica Foto' : 'Upload Photo',
    },
    btn: language === 'IT' ? 'Genera Arredamento' : 'Generate Furniture',
    magic: language === 'IT' ? 'Aiutami a scrivere' : 'Help me write',
    results: {
      title: language === 'IT' ? 'Il Tuo Progetto' : 'Your Project',
      shopping: language === 'IT' ? 'Lista della Spesa' : 'Shopping List',
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const design = await generateRoomDesign(formData, language);
      setResult(design);
    } catch (error) {
      console.error(error);
      alert(language === 'IT' ? "Errore nella generazione." : "Generation error.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploadingImage(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData({ ...formData, image: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getGoogleSearchLink = (itemName: string) => {
    return `https://www.google.com/search?q=${encodeURIComponent(itemName)}&tbm=shop`;
  };

  const inputClass = `w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none transition-colors
    ${theme === 'deepBlue' 
      ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' 
      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white'
    }`;

  const labelClass = `block text-sm font-semibold mb-2 ${theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-700 dark:text-gray-300'}`;

  return (
    <div className={`min-h-[calc(100vh-64px)] py-8 px-4 sm:px-6 lg:px-8
      ${theme === 'deepBlue' ? 'bg-[#0f172a]' : ''}
    `}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column: Inputs */}
        <div className="space-y-8 animate-slide-in">
          <div className="text-center lg:text-left">
            <h2 className={`text-3xl font-bold mb-2 ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
              {t.title}
            </h2>
            <p className={theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500 dark:text-gray-400'}>
              {t.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className={labelClass}>{t.fields.room}</label>
              <input
                type="text"
                required
                className={inputClass}
                value={formData.roomType}
                onChange={(e) => setFormData({...formData, roomType: e.target.value})}
              />
            </div>

            <div className="relative">
              <div className="flex justify-between items-center mb-2">
                <label className={`block text-sm font-semibold ${theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-700 dark:text-gray-300'}`}>
                    {t.fields.desc}
                </label>
                <button
                    type="button"
                    onClick={onHelpRequest}
                    className="flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors animate-pulse"
                >
                    <Wand2 size={14} />
                    {t.magic}
                </button>
              </div>
              <textarea
                required
                rows={4}
                className={inputClass}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                    <span className="flex items-center gap-1"><Banknote size={14}/> {t.fields.budget}</span>
                </label>
                <input
                  type="text"
                  required
                  className={inputClass}
                  value={formData.budget}
                  onChange={(e) => setFormData({...formData, budget: e.target.value})}
                />
              </div>
              <div>
                <label className={labelClass}>
                    <span className="flex items-center gap-1"><Ruler size={14}/> {t.fields.dims}</span>
                </label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.dimensions}
                  onChange={(e) => setFormData({...formData, dimensions: e.target.value})}
                />
              </div>
            </div>

             {/* Functional File Upload */}
            <div 
                onClick={() => !isUploadingImage && fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors overflow-hidden group
               ${theme === 'deepBlue' 
                 ? 'border-slate-700 hover:border-indigo-500 bg-slate-800/50' 
                 : 'border-gray-300 hover:border-indigo-500 bg-gray-50 dark:bg-gray-800/50'
               }
            `}>
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageUpload}
                /> 
                
                {isUploadingImage ? (
                    <div className="flex flex-col items-center justify-center py-4">
                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
                        <span className={`text-sm ${theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500'}`}>
                            {language === 'IT' ? 'Caricamento...' : 'Uploading...'}
                        </span>
                    </div>
                ) : formData.image ? (
                    <div className="relative h-48 w-full">
                        <img 
                            src={formData.image} 
                            alt="Room Preview" 
                            className="w-full h-full object-cover rounded-lg"
                        />
                        <button 
                            onClick={clearImage}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-sm z-10"
                            title="Remove image"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ) : (
                    <>
                        <ImageIcon className="w-8 h-8 mx-auto mb-2 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                        <span className={`text-sm ${theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500'}`}>
                            {t.fields.upload}
                        </span>
                    </>
                )}
            </div>

            <button
              type="submit"
              disabled={loading || isUploadingImage}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin" /> : <PenTool />}
              {loading ? (language === 'IT' ? 'Progettazione in corso...' : 'Designing...') : t.btn}
            </button>
          </form>
        </div>

        {/* Right Column: Output */}
        <div className={`rounded-2xl p-6 lg:p-8 min-h-[500px] transition-all
           ${theme === 'deepBlue' 
             ? 'bg-slate-800 border border-slate-700 shadow-2xl shadow-black/50' 
             : 'bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700'
           }
        `}>
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-4">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
                 <PenTool className="w-8 h-8 text-indigo-500" />
              </div>
              <p className={theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500'}>
                {language === 'IT' ? 'Il risultato apparirà qui.' : 'Your design will appear here.'}
              </p>
            </div>
          )}

          {loading && (
             <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
                <p className={`text-lg font-medium animate-pulse ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                    {language === 'IT' ? 'Generazione rendering 3D in corso...' : 'Generating 3D rendering...'}
                </p>
                <p className={`text-sm ${theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500'}`}>
                    {language === 'IT' ? '(Potrebbe richiedere fino a 20 secondi)' : '(May take up to 20 seconds)'}
                </p>
             </div>
          )}

          {result && !loading && (
            <div className="space-y-8 animate-fade-in">
                {/* Result Header */}
                <div className="flex justify-between items-center">
                    <h3 className={`text-2xl font-bold flex items-center gap-2 ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                        <Sparkles className="text-yellow-500" />
                        {result.designStyle}
                    </h3>
                    <a 
                        href={result.generatedImage} 
                        download={`arreder-ai-design.png`}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        title="Download Image"
                    >
                        <Download className={theme === 'deepBlue' ? 'text-slate-300' : 'text-gray-600 dark:text-gray-300'} />
                    </a>
                </div>

                {/* Generated Image */}
                <div className="relative rounded-xl overflow-hidden shadow-lg aspect-[4/3] bg-gray-100 dark:bg-gray-900 group">
                    <img 
                        src={result.generatedImage} 
                        alt={result.designStyle}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-black/10 rounded-xl"></div>
                </div>

                <div className={`h-px w-full ${theme === 'deepBlue' ? 'bg-slate-700' : 'bg-gray-200 dark:bg-gray-700'}`}></div>

                {/* Shopping List */}
                <div>
                    <h4 className={`text-lg font-bold mb-4 flex items-center gap-2 ${theme === 'deepBlue' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                        <ShoppingBag className="text-indigo-500" />
                        {t.results.shopping}
                    </h4>
                    <div className="space-y-4">
                        {result.shoppingList.map((item, idx) => (
                            <div key={idx} className={`p-4 rounded-lg flex justify-between items-start gap-4 group transition-all duration-300 hover:shadow-md hover:scale-[1.02]
                                ${theme === 'deepBlue' 
                                    ? 'bg-slate-900/50 hover:bg-slate-900' 
                                    : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }
                            `}>
                                <div className="flex-1">
                                    <h5 className={`font-semibold ${theme === 'deepBlue' ? 'text-slate-200' : 'text-gray-900 dark:text-white'}`}>{item.name}</h5>
                                    <p className={`text-sm mt-1 ${theme === 'deepBlue' ? 'text-slate-400' : 'text-gray-500 dark:text-gray-400'}`}>{item.description}</p>
                                    <span className="inline-block mt-2 text-sm font-medium text-green-500">{item.estimatedPrice}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <a 
                                        href={getGoogleSearchLink(item.name)}
                                        target="_blank" 
                                        rel="noreferrer" 
                                        className="p-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:scale-110 transition-transform shadow-sm"
                                        title={language === 'IT' ? "Cerca su Google" : "Search on Google"}
                                    >
                                        <Search size={18} />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppCore;