import React, { useState, useRef, useEffect } from 'react';
import { 
  Wand2, 
  Copy, 
  RotateCcw, 
  Sparkles, 
  Type, 
  Settings2, 
  Check, 
  AlertCircle,
  Feather
} from 'lucide-react';
import { Tone, Complexity, HumanizeSettings } from './types';
import { humanizeTextStream } from './services/geminiService';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<HumanizeSettings>({
    tone: Tone.Conversational,
    complexity: Complexity.Standard,
    addIdioms: true,
    varySentenceLength: true,
  });
  const [copied, setCopied] = useState(false);

  // Auto-resize textarea ref
  const outputRef = useRef<HTMLTextAreaElement>(null);

  const handleHumanize = async () => {
    if (!inputText.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    setOutputText('');

    try {
      const stream = await humanizeTextStream(inputText, settings);
      
      for await (const chunk of stream) {
        if (chunk.text) {
          setOutputText(prev => prev + chunk.text);
        }
      }
    } catch (err) {
      setError("Failed to process text. Please ensure your API key is configured correctly.");
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getWordCount = (text: string) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-100 selection:text-brand-900">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-brand-600 p-2 rounded-lg text-white">
              <Feather size={20} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-700 to-brand-500">
              Humanizer AI
            </h1>
          </div>
          <div className="flex items-center space-x-4 text-sm text-slate-500">
            <span className="hidden sm:inline">Powered by Gemini 3 Flash</span>
            <a 
              href="#" 
              className="text-brand-600 font-medium hover:text-brand-700 transition-colors"
              onClick={(e) => e.preventDefault()}
            >
              Docs
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro */}
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Make your AI text undetectable.</h2>
          <p className="text-slate-500 text-lg">
            Convert robotic AI content into natural, engaging, human-written text in seconds.
          </p>
        </div>

        {/* Main Interface Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Settings Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center space-x-2 mb-4 text-slate-800 font-semibold">
                <Settings2 size={18} />
                <span>Configuration</span>
              </div>
              
              {/* Tone Setting */}
              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Tone
                </label>
                <div className="space-y-2">
                  {(Object.values(Tone) as Tone[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setSettings({ ...settings, tone: t })}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                        settings.tone === t
                          ? 'bg-brand-50 text-brand-700 font-medium ring-1 ring-brand-200'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Complexity Setting */}
              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Complexity
                </label>
                <select
                  value={settings.complexity}
                  onChange={(e) => setSettings({ ...settings, complexity: e.target.value as Complexity })}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2.5 outline-none"
                >
                  {Object.values(Complexity).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={settings.addIdioms}
                    onChange={(e) => setSettings({ ...settings, addIdioms: e.target.checked })}
                    className="form-checkbox h-4 w-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500 transition duration-150 ease-in-out"
                  />
                  <span className="text-sm text-slate-600 group-hover:text-slate-900">Add Idioms</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={settings.varySentenceLength}
                    onChange={(e) => setSettings({ ...settings, varySentenceLength: e.target.checked })}
                    className="form-checkbox h-4 w-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500 transition duration-150 ease-in-out"
                  />
                  <span className="text-sm text-slate-600 group-hover:text-slate-900">Vary Sentence Structure</span>
                </label>
              </div>

            </div>

             {/* Pro Tip Card */}
             <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                <div className="flex items-start space-x-3">
                    <Sparkles className="text-indigo-500 mt-0.5" size={18} />
                    <div>
                        <h4 className="text-sm font-semibold text-indigo-900">Pro Tip</h4>
                        <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
                            For best results, provide at least 2-3 paragraphs of context. The model works better with more material to rewrite.
                        </p>
                    </div>
                </div>
             </div>
          </div>

          {/* Editors Area */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Input Column */}
            <div className="flex flex-col h-[600px]">
              <div className="flex items-center justify-between mb-3 px-1">
                <label className="flex items-center text-sm font-semibold text-slate-700">
                  <Type size={16} className="mr-2 text-slate-400" />
                  AI Generated Text
                </label>
                <span className="text-xs text-slate-400 font-medium">
                  {getWordCount(inputText)} words
                </span>
              </div>
              
              <div className="relative flex-grow group">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste your AI-generated text here..."
                  className="w-full h-full p-6 resize-none rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-slate-700 text-base leading-relaxed transition-all"
                  spellCheck={false}
                />
                {inputText && (
                  <button
                    onClick={() => setInputText('')}
                    className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                    title="Clear text"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Actions (Mobile Only - usually this would be between but for grid layout we place it bottom or special) */}
            {/* For this layout, we'll put a Floating Action Button or a centered button if stacked, but since we are side-by-side on desktop, let's put the main action button in the middle visually or at the bottom of the sidebar? 
                Let's put the action button prominent in the Output column header or floating.
                Actually, a better UX is a central bar or bottom bar. Let's add a CTA between the columns on mobile, or at the top of right column.
             */}

            {/* Output Column */}
            <div className="flex flex-col h-[600px] relative">
              <div className="flex items-center justify-between mb-3 px-1">
                <label className="flex items-center text-sm font-semibold text-brand-700">
                  <Feather size={16} className="mr-2" />
                  Humanized Result
                </label>
                <div className="flex items-center space-x-3">
                  <span className="text-xs text-slate-400 font-medium">
                    {getWordCount(outputText)} words
                  </span>
                  {outputText && (
                    <button
                        onClick={copyToClipboard}
                        className={`flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded transition-colors ${copied ? 'text-green-600 bg-green-50' : 'text-slate-500 hover:text-brand-600 hover:bg-slate-100'}`}
                    >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="relative flex-grow">
                 {/* Processing Overlay */}
                 {isProcessing && !outputText && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 rounded-xl flex items-center justify-center">
                        <div className="flex flex-col items-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500 mb-3"></div>
                            <p className="text-sm font-medium text-brand-600 animate-pulse">Humanizing...</p>
                        </div>
                    </div>
                 )}

                <textarea
                  ref={outputRef}
                  readOnly
                  value={outputText}
                  placeholder="The humanized version will appear here..."
                  className={`w-full h-full p-6 resize-none rounded-xl border shadow-sm outline-none text-base leading-relaxed font-serif transition-all
                    ${outputText ? 'bg-white border-brand-200 text-slate-800' : 'bg-slate-50 border-slate-200 text-slate-400'}
                    ${isProcessing ? 'ring-2 ring-brand-100' : ''}
                  `}
                />
              </div>

                {/* Primary Action Button - Positioned absolutely at the bottom or separate */}
               <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-[90%] md:max-w-[80%]">
                 <button
                    onClick={handleHumanize}
                    disabled={isProcessing || !inputText.trim()}
                    className={`w-full group relative flex items-center justify-center py-3 px-4 border border-transparent text-base font-medium rounded-full text-white shadow-lg overflow-hidden transition-all duration-300
                        ${isProcessing || !inputText.trim() 
                            ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                            : 'bg-brand-600 hover:bg-brand-700 hover:shadow-brand-500/30 hover:-translate-y-0.5 active:translate-y-0'
                        }
                    `}
                 >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                    {isProcessing ? (
                        <>
                            <span className="opacity-0">Humanize Text</span>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center space-x-2">
                            <Wand2 size={18} className={inputText.trim() ? "animate-pulse" : ""} />
                            <span>Humanize Text</span>
                        </div>
                    )}
                 </button>
               </div>
            </div>

          </div>
        </div>

        {/* Error Notification */}
        {error && (
            <div className="fixed bottom-4 right-4 max-w-md bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg flex items-start space-x-3 animate-[slideIn_0.3s_ease-out]">
                <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
                <div>
                    <h3 className="text-sm font-semibold text-red-800">Error</h3>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                    <span className="sr-only">Close</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
