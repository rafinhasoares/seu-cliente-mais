import React from 'react';
import { Globe, BrainCircuit } from 'lucide-react';
import { AppState, ProcessingLog } from '../types';

interface LoadingProps {
  state: AppState;
  logs: ProcessingLog[];
}

export const Loading: React.FC<LoadingProps> = ({ state, logs }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="flex flex-col items-center justify-center text-center space-y-6">
          
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-white p-4 rounded-full border-2 border-indigo-100 shadow-sm">
                {state === AppState.FETCHING_SITEMAP ? (
                    <Globe className="w-10 h-10 text-indigo-600 animate-pulse" />
                ) : (
                    <BrainCircuit className="w-10 h-10 text-purple-600 animate-pulse" />
                )}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {state === AppState.FETCHING_SITEMAP 
                ? 'Mapeando estrutura do site...' 
                : 'Inteligência Artificial analisando oportunidades...'}
            </h3>
            <p className="text-gray-500 mt-2">
              Isso pode levar alguns segundos dependendo do tamanho do site.
            </p>
          </div>

          <div className="w-full max-w-md bg-gray-50 rounded-lg p-4 h-48 overflow-y-auto font-mono text-xs text-left border border-gray-100 custom-scrollbar">
             {logs.slice().reverse().map((log, i) => (
               <div key={i} className="mb-2 last:mb-0">
                 <span className="text-gray-400">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                 <span className="text-gray-700">{log.message}</span>
               </div>
             ))}
          </div>

        </div>
      </div>
    </div>
  );
};