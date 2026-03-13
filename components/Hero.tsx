import React, { useState } from 'react';
import { Sparkles, Globe2 } from 'lucide-react';
import { AppState } from '../types';
import { ApiKeyManager } from './ApiKeyManager';

interface HeroProps {
  onAnalyze: (url: string) => void;
  appState: AppState;
  apiKey: string;
  usageCount: number;
  onKeyChange: (key: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onAnalyze, appState, apiKey, usageCount, onKeyChange }) => {
  const [url, setUrl] = useState('');

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAnalyze(url.trim());
    }
  };

  const isLoading = appState === AppState.FETCHING_SITEMAP || appState === AppState.ANALYZING_CONTENT;
  const hasKey = apiKey.length > 0;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 text-center">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-indigo-50 rounded-2xl">
            <Sparkles className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl mb-6">
          <span className="block">Analise sites e crie</span>
          <span className="block text-indigo-600">Propostas Irresistíveis</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-500 mb-10">
          Analise o conteúdo de potenciais clientes e encontre novas oportunidades de prospecção em segundos.
        </p>

        <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
          {/* URL Form */}
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Analisar site do possível cliente</h2>
            <form onSubmit={handleUrlSubmit} className="relative">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Globe2 className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-11 pr-32 py-4 bg-gray-50 border border-gray-300 rounded-full leading-5 text-black placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
                  placeholder="https://site-do-cliente.com.br"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isLoading}
                  required
                />
                <button
                  type="submit"
                  disabled={isLoading || !hasKey}
                  className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white px-6 rounded-full font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center"
                >
                  {isLoading ? 'Analisando...' : 'Analisar'}
                </button>
              </div>
              {!hasKey && url.trim() && (
                <p className="mt-2 text-sm text-orange-600">⚠️ Configure sua chave API abaixo para analisar sites.</p>
              )}
              <p className="mt-3 text-sm text-gray-400">
                Tente urls como: <i>rockcontent.com</i>, <i>neilpatel.com</i>
              </p>
            </form>
          </div>

          {/* API Key Card */}
          <ApiKeyManager
            onKeyChange={onKeyChange}
            apiKey={apiKey}
            usageCount={usageCount}
          />
        </div>
      </div>
    </div>
  );
};