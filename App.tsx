import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { Loading } from './components/Loading';
import { Results } from './components/Results';
import { ApiKeyModal, useApiKey } from './components/ApiKeyManager';
import { AppState, ProcessingLog, AnalysisResult } from './types';
import { fetchSitemap, extractSlugsFromUrls } from './services/crawler';
import { analyzeSiteContent } from './services/gemini';
import { AlertCircle, ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [logs, setLogs] = useState<ProcessingLog[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // API Key management
  const { apiKey, usageCount, hasKey, incrementUsage, loaded } = useApiKey();
  const [localApiKey, setLocalApiKey] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Sync key from hook
  useEffect(() => {
    setLocalApiKey(apiKey);
  }, [apiKey]);

  // Show modal on first access if no key saved
  useEffect(() => {
    if (loaded && !hasKey) {
      setShowModal(true);
    }
  }, [loaded, hasKey]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, { message, timestamp: Date.now() }]);
  };

  const handleKeyChange = (key: string) => {
    setLocalApiKey(key);
  };

  const handleAnalyze = async (url: string) => {
    if (!localApiKey) {
      setError('Você precisa configurar sua chave API do Gemini antes de fazer uma análise.');
      setShowModal(true);
      return;
    }

    setAppState(AppState.FETCHING_SITEMAP);
    setLogs([]);
    setError(null);
    setResult(null);

    try {
      addLog(`Iniciando busca de sitemap para: ${url}`);
      const sitemapEntries = await fetchSitemap(url);

      if (sitemapEntries.length === 0) {
        throw new Error("Nenhuma URL encontrada no sitemap.");
      }

      addLog(`Encontradas ${sitemapEntries.length} URLs brutas.`);
      addLog("Filtrando e processando URLs de conteúdo...");

      const { urls: contentUrls, totalValid } = extractSlugsFromUrls(sitemapEntries);
      addLog(`Selecionadas ${contentUrls.length} URLs para análise (de ${totalValid} URLs de conteúdo encontradas).`);

      setAppState(AppState.ANALYZING_CONTENT);
      addLog("Enviando dados para Inteligência Artificial...");

      // Run AI Analysis with user's API key
      const analysis = await analyzeSiteContent(contentUrls, url, localApiKey);

      addLog("Análise concluída com sucesso!");
      incrementUsage();

      // Merge crawler stats with AI analysis
      setResult({
        ...analysis,
        total_urls_found: totalValid,
        analyzed_urls_count: contentUrls.length
      });

      setAppState(AppState.SUCCESS);

    } catch (err: any) {
      console.error(err);
      const message = err.message || "Ocorreu um erro desconhecido.";
      // Check for API key errors
      if (message.includes('API key') || message.includes('API_KEY') || message.includes('401') || message.includes('403')) {
        setError("Chave API inválida ou sem permissão. Verifique sua chave do Gemini e tente novamente.");
      } else {
        setError(message);
      }
      setAppState(AppState.ERROR);
    }
  };

  const resetState = () => {
    setAppState(AppState.IDLE);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-4">
              {appState !== AppState.IDLE && (
                <button onClick={resetState} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500" title="Voltar ao início">
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <span className="text-2xl font-bold text-indigo-600 cursor-pointer" onClick={resetState}>Seu Cliente +</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500 hidden sm:block">Ferramenta para Redatores Freelancer</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        {appState === AppState.IDLE && (
          <Hero
            onAnalyze={handleAnalyze}
            appState={appState}
            apiKey={localApiKey}
            usageCount={usageCount}
            onKeyChange={handleKeyChange}
          />
        )}

        {/* Error Display */}
        {error && (
          <div className="max-w-3xl mx-auto mt-8 px-4">
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-red-800 font-medium">Erro</h3>
                <p className="text-red-700 mt-1">{error}</p>
                <button onClick={resetState} className="text-red-800 underline text-sm mt-2">Tentar novamente</button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {(appState === AppState.FETCHING_SITEMAP || appState === AppState.ANALYZING_CONTENT) && (
          <Loading state={appState} logs={logs} />
        )}

        {/* Results State */}
        {appState === AppState.SUCCESS && result && (
          <Results result={result} onReset={resetState} />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} Seu Cliente +. Por <a href="https://agenciapepper.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Agência Pepper</a>.
          </p>
        </div>
      </footer>

      {/* API Key Modal — shown on first access */}
      {showModal && !localApiKey && (
        <ApiKeyModal
          onKeyChange={(key) => {
            handleKeyChange(key);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default App;