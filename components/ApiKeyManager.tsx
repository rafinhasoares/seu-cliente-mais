import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Trash2, Save, ChevronDown, ChevronUp, HelpCircle, ExternalLink, CheckCircle, AlertCircle, ShieldCheck, X } from 'lucide-react';

const STORAGE_KEY = 'seu-cliente-gemini-key';
const USAGE_KEY = 'seu-cliente-usage-count';

// ─── Hook to read API key from localStorage ────────────────────────────────

export function useApiKey() {
    const [apiKey, setApiKey] = useState('');
    const [usageCount, setUsageCount] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setApiKey(localStorage.getItem(STORAGE_KEY) || '');
        setUsageCount(parseInt(localStorage.getItem(USAGE_KEY) || '0', 10));
        setLoaded(true);
    }, []);

    const hasKey = apiKey.length > 0;

    const incrementUsage = () => {
        const newCount = usageCount + 1;
        setUsageCount(newCount);
        localStorage.setItem(USAGE_KEY, String(newCount));
    };

    return { apiKey, usageCount, hasKey, incrementUsage, loaded };
}

function maskKey(key: string): string {
    if (key.length <= 8) return '••••••••';
    return key.substring(0, 4) + '••••••' + key.substring(key.length - 4);
}

// ─── Shared form content ─────────────────────────────────────────────────────

function KeyFormContent({
    editKey, setEditKey,
    showKey, setShowKey,
    showTutorial, setShowTutorial,
    showExplanation, setShowExplanation,
    handleSave, handleClear,
    saved, hasKey, usageCount,
}: any) {
    return (
        <div className="space-y-4">
            {/* Explanation toggle */}
            <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:underline"
            >
                <ShieldCheck className="w-3.5 h-3.5" />
                {showExplanation ? 'Ocultar explicação' : 'Por que é pedida sua chave e como será usada?'}
            </button>

            {showExplanation && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm space-y-2 text-amber-900">
                    <p>
                        <strong>Por que pedimos sua chave?</strong><br />
                        O Seu Cliente + usa inteligência artificial (Google Gemini) para analisar os conteúdos do site alvo e gerar sugestões. Este serviço tem custo por requisição.
                    </p>
                    <p>
                        Para manter a ferramenta <strong>gratuita e sem limites artificiais</strong>, pedimos que cada usuário use sua própria chave — que é obtida gratuitamente no site do Google.
                    </p>
                    <p>
                        <strong>Como sua chave é usada?</strong><br />
                        Sua chave é enviada <strong>diretamente à API do Google</strong> no momento da análise e <strong>nunca é armazenada em servidores</strong>. Ela fica salva apenas no seu navegador (localStorage).
                    </p>
                </div>
            )}

            {/* Tutorial toggle */}
            <button
                onClick={() => setShowTutorial(!showTutorial)}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:underline"
            >
                <HelpCircle className="w-3.5 h-3.5" />
                {showTutorial ? 'Ocultar tutorial' : 'Como obter minha chave API? (tutorial passo a passo)'}
            </button>

            {showTutorial && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm space-y-2">
                    <h4 className="font-bold text-blue-800 mb-2">🔑 Chave do Google Gemini (gratuita)</h4>
                    <ol className="list-decimal ml-5 space-y-1 text-blue-900">
                        <li>Acesse <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline font-medium">Google AI Studio → API Keys</a> <ExternalLink className="w-3 h-3 inline" /></li>
                        <li>Faça login com sua conta Google (crie uma se não tiver)</li>
                        <li>Clique em <strong>&quot;Create API Key&quot;</strong></li>
                        <li>Selecione ou crie um projeto no Google Cloud</li>
                        <li>Copie a chave gerada (começa com <code className="bg-blue-100 px-1 rounded">AIza...</code>)</li>
                    </ol>
                    <p className="mt-1 text-xs text-blue-700">✅ O plano gratuito inclui ~1.500 requisições/dia — suficiente para muitas análises!</p>
                </div>
            )}

            {/* Key input */}
            <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Chave API do Gemini</label>
                <div className="relative">
                    <input
                        type={showKey ? "text" : "password"}
                        value={editKey}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditKey(e.target.value)}
                        placeholder="AIza..."
                        className="block w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 pr-10 transition-all"
                    />
                    <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
                <button
                    onClick={handleSave}
                    disabled={!editKey.trim()}
                    className="flex-grow flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    <span>{saved ? 'Salva!' : 'Salvar chave'}</span>
                </button>
                {hasKey && (
                    <button
                        onClick={handleClear}
                        className="px-3 py-2 border border-gray-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Usage counter */}
            {hasKey && (
                <div className="text-center text-xs text-gray-400">
                    Análises realizadas com sua chave: <strong>{usageCount}</strong>
                </div>
            )}

            <p className="text-xs text-gray-400 text-center">
                🔒 Sua chave é salva apenas no seu navegador e nunca é armazenada em nossos servidores.
            </p>
        </div>
    );
}


// ─── Floating modal for first-time users ─────────────────────────────────────

interface ApiKeyModalProps {
    onKeyChange: (key: string) => void;
    onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onKeyChange, onClose }) => {
    const [editKey, setEditKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        localStorage.setItem(STORAGE_KEY, editKey.trim());
        onKeyChange(editKey.trim());
        setSaved(true);
        setTimeout(() => {
            setSaved(false);
            onClose();
        }, 800);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <Key className="w-6 h-6 text-indigo-600" />
                            <h2 className="text-lg font-bold text-gray-900">Configure sua Chave API</h2>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 mb-4">
                        Para analisar sites, você precisa de uma chave gratuita do Google Gemini. Leva menos de 2 minutos!
                    </p>

                    <KeyFormContent
                        editKey={editKey} setEditKey={setEditKey}
                        showKey={showKey} setShowKey={setShowKey}
                        showTutorial={showTutorial} setShowTutorial={setShowTutorial}
                        showExplanation={showExplanation} setShowExplanation={setShowExplanation}
                        handleSave={handleSave} handleClear={() => { }}
                        saved={saved} hasKey={false} usageCount={0}
                    />
                </div>
            </div>
        </div>
    );
};


// ─── Inline card for returning users (collapsed by default) ──────────────────

interface ApiKeyManagerProps {
    onKeyChange: (key: string) => void;
    apiKey: string;
    usageCount: number;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ onKeyChange, apiKey, usageCount }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [editKey, setEditKey] = useState(apiKey);
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setEditKey(apiKey);
    }, [apiKey]);

    const hasKey = apiKey.length > 0;

    const handleSave = () => {
        localStorage.setItem(STORAGE_KEY, editKey.trim());
        onKeyChange(editKey.trim());
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleClear = () => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(USAGE_KEY);
        setEditKey('');
        onKeyChange('');
    };

    return (
        <div className="border-2 border-dashed border-indigo-200 rounded-xl overflow-hidden bg-white/80">
            {/* Header — always visible */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between text-left px-4 py-3 hover:bg-gray-50 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-indigo-600" />
                    <span className="font-semibold text-sm text-gray-700">Sua Chave API</span>
                    {hasKey ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Configurada
                        </span>
                    ) : (
                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Necessária
                        </span>
                    )}
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>

            {/* Key status summary (shown when collapsed AND key exists) */}
            {!isOpen && hasKey && (
                <div className="px-4 pb-3 text-xs text-gray-400 space-y-1">
                    <div className="flex justify-between">
                        <span>Gemini: <code className="bg-gray-100 px-1 rounded">{maskKey(apiKey)}</code></span>
                        <span>Análises: <strong>{usageCount}</strong></span>
                    </div>
                </div>
            )}

            {/* Expanded content */}
            {isOpen && (
                <div className="px-4 pb-4">
                    <KeyFormContent
                        editKey={editKey} setEditKey={setEditKey}
                        showKey={showKey} setShowKey={setShowKey}
                        showTutorial={showTutorial} setShowTutorial={setShowTutorial}
                        showExplanation={showExplanation} setShowExplanation={setShowExplanation}
                        handleSave={handleSave} handleClear={handleClear}
                        saved={saved} hasKey={hasKey} usageCount={usageCount}
                    />
                </div>
            )}
        </div>
    );
};
