
import React, { useState } from 'react';
import { AnalysisResult, AnalysisOpportunity } from '../types';
import { Copy, CheckCircle, Send, Lightbulb, TrendingUp, Search, PenTool, ChevronRight, BarChart3, Eye, X, ExternalLink, Zap, Repeat, Building2, AlertTriangle, ArrowLeft } from 'lucide-react';

interface ResultsProps {
    result: AnalysisResult;
    onReset: () => void;
}

export const Results: React.FC<ResultsProps> = ({ result, onReset }) => {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [viewUrl, setViewUrl] = useState<string | null>(null);

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const getIconForType = (type: string) => {
        switch (type) {
            case 'NEW_TOPIC': return <Lightbulb className="w-5 h-5 text-yellow-600" />;
            case 'CONTENT_IMPROVEMENT': return <TrendingUp className="w-5 h-5 text-blue-600" />;
            case 'SEO_GAP': return <Search className="w-5 h-5 text-green-600" />;
            case 'COPY_OPTIMIZATION': return <PenTool className="w-5 h-5 text-purple-600" />;
            case 'SUGGESTED_FEATURE': return <Zap className="w-5 h-5 text-orange-600" />;
            case 'REPURPOSING_CONTENT': return <Repeat className="w-5 h-5 text-pink-600" />;
            default: return <Lightbulb className="w-5 h-5" />;
        }
    };

    const getLabelForType = (type: string) => {
        switch (type) {
            case 'NEW_TOPIC': return 'Novo Tópico';
            case 'CONTENT_IMPROVEMENT': return 'Melhoria de Conteúdo';
            case 'SEO_GAP': return 'Gap de SEO';
            case 'COPY_OPTIMIZATION': return 'Otimização de Copy';
            case 'SUGGESTED_FEATURE': return 'Feature/Ferramenta';
            case 'REPURPOSING_CONTENT': return 'Reaproveitamento';
            default: return type;
        }
    };

    const getColorForType = (type: string) => {
        switch (type) {
            case 'NEW_TOPIC': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'CONTENT_IMPROVEMENT': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'SEO_GAP': return 'bg-green-50 text-green-700 border-green-200';
            case 'COPY_OPTIMIZATION': return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'SUGGESTED_FEATURE': return 'bg-orange-50 text-orange-700 border-orange-200';
            case 'REPURPOSING_CONTENT': return 'bg-pink-50 text-pink-700 border-pink-200';
            default: return 'bg-gray-50 text-gray-700';
        }
    };

    // Check if content was truncated
    const totalFound = result.total_urls_found || 0;
    const analyzedCount = result.analyzed_urls_count || 0;
    const isTruncated = totalFound > analyzedCount;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">

            {/* 1. SECTION: Company Info */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="bg-indigo-50/50 p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                                <Building2 className="w-8 h-8 text-indigo-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{result.company_name || 'Empresa em Análise'}</h1>
                                {result.main_url && (
                                    <a href={result.main_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1 hover:underline">
                                        {result.main_url} <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-4 text-sm">
                            <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
                                <span className="block text-xs font-semibold text-gray-400 uppercase">Nicho</span>
                                <span className="font-medium text-gray-800">{result.niche}</span>
                            </div>
                            <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
                                <span className="block text-xs font-semibold text-gray-400 uppercase">Público</span>
                                <span className="font-medium text-gray-800">{result.target_audience}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. SECTION: Audit Summary */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full opacity-50 pointer-events-none"></div>
                <div className="flex items-center gap-3 mb-4 relative z-10">
                    <BarChart3 className="w-6 h-6 text-indigo-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Resumo da Auditoria</h2>
                </div>
                <div className="prose prose-indigo max-w-none text-gray-700 relative z-10">
                    <p className="leading-relaxed text-lg">{result.audit_summary}</p>
                </div>
            </div>

            {/* 3. SECTION: Opportunities */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">{result.opportunities.length}</span>
                    Oportunidades Encontradas
                </h2>

                {/* Truncation Warning */}
                {isTruncated && (
                    <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold text-orange-800">Atenção: Análise Parcial do Site</h4>
                            <p className="text-sm text-orange-700 mt-1">
                                O site analisado possui <strong>{totalFound} páginas de conteúdo</strong>, mas nossa análise foi limitada às <strong>{analyzedCount} mais recentes/relevantes</strong> para otimização de processamento.
                                <br />
                                <span className="font-semibold underline">Dica importante:</span> Verifique manualmente se as sugestões de "Novo Tópico" já não existem no site (nas páginas antigas não lidas) antes de enviar a proposta ao cliente.
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {result.opportunities.map((opp, idx) => (
                        <OpportunityCard
                            key={idx}
                            opportunity={opp}
                            index={idx}
                            onCopy={handleCopy}
                            isCopied={copiedIndex === idx}
                            getIcon={getIconForType}
                            getLabel={getLabelForType}
                            getColor={getColorForType}
                            onViewUrl={setViewUrl}
                        />
                    ))}
                </div>
            </div>

            {/* URL Viewer Modal */}
            {viewUrl && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full h-[90vh] max-w-6xl rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-slide-up">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 overflow-hidden flex-1 mr-4">
                                <h3 className="font-semibold text-gray-700 whitespace-nowrap">Visualizando artigo original</h3>
                                <span className="hidden sm:inline text-gray-300">|</span>
                                <a href={viewUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center gap-1 truncate hover:underline" title={viewUrl}>
                                    <span className="truncate">{viewUrl}</span>
                                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                </a>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={viewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4" /> Abrir no navegador
                                </a>
                                <button
                                    onClick={() => setViewUrl(null)}
                                    className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                                    aria-label="Fechar"
                                >
                                    <X className="w-6 h-6 text-gray-500" />
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 bg-gray-100 relative">
                            <iframe
                                src={viewUrl}
                                className="w-full h-full border-0"
                                title="Content Preview"
                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                            />
                            {/* Fallback/Overlay warning since many sites block iframes */}
                            <div className="absolute top-0 left-0 w-full p-2 text-center pointer-events-none">
                                <div className="inline-block bg-yellow-50 text-yellow-800 text-xs px-3 py-1 rounded-full border border-yellow-200 shadow-sm opacity-90">
                                    Se o site não carregar abaixo, utilize o botão "Abrir no navegador"
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Back to start button */}
            <div className="flex justify-center pt-4 pb-8">
                <button
                    onClick={onReset}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-md text-lg"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Fazer nova análise
                </button>
            </div>

        </div>
    );
};

const OpportunityCard: React.FC<{
    opportunity: AnalysisOpportunity;
    index: number;
    onCopy: (text: string, idx: number) => void;
    isCopied: boolean;
    getIcon: (t: string) => React.ReactNode;
    getLabel: (t: string) => string;
    getColor: (t: string) => string;
    onViewUrl: (url: string) => void;
}> = ({ opportunity, index, onCopy, isCopied, getIcon, getLabel, getColor, onViewUrl }) => {

    const [activeTab, setActiveTab] = useState<'details' | 'email'>('details');

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 bg-white">
                <div className="flex items-start justify-between mb-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getColor(opportunity.type)}`}>
                        {getIcon(opportunity.type)}
                        {getLabel(opportunity.type)}
                    </span>
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-gray-400 uppercase">Impacto</span>
                        <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className={`w-1.5 h-4 rounded-sm ${i < (opportunity.relevance_score / 2) ? 'bg-indigo-500' : 'bg-gray-200'}`} />
                            ))}
                        </div>
                    </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 leading-tight mb-2">{opportunity.title}</h3>

                {opportunity.original_url && (
                    <div className="mt-3">
                        <button
                            onClick={() => onViewUrl(opportunity.original_url!)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 px-2.5 py-1.5 rounded-md transition-colors border border-gray-200 hover:border-indigo-200 group"
                        >
                            <Eye className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            Ver conteúdo original
                        </button>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${activeTab === 'details' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Detalhes da Estratégia
                </button>
                <button
                    onClick={() => setActiveTab('email')}
                    className={`flex-1 py-3 text-sm font-medium text-center transition-colors flex items-center justify-center gap-2 ${activeTab === 'email' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Send className="w-3 h-3" />
                    Pitch de Venda
                </button>
            </div>

            {/* Content */}
            <div className="p-6 flex-grow bg-gray-50/50">
                {activeTab === 'details' ? (
                    <div className="prose prose-sm max-w-none">
                        <p className="text-gray-600 leading-relaxed">{opportunity.reasoning}</p>

                        <div className="mt-6 flex items-center gap-2 text-indigo-600 font-medium cursor-pointer hover:underline text-sm" onClick={() => setActiveTab('email')}>
                            Ver sugestão de email <ChevronRight className="w-4 h-4" />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Assunto</div>
                            <div className="text-sm font-medium text-gray-900">{opportunity.email_subject}</div>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-4 relative group">
                            <div className="text-xs font-semibold text-gray-400 uppercase mb-2">Corpo do Email</div>
                            <div className="text-sm text-gray-700 whitespace-pre-line">{opportunity.email_body}</div>

                            <div className="absolute top-2 right-2">
                                <button
                                    onClick={() => onCopy(`${opportunity.email_subject}\n\n${opportunity.email_body}`, index)}
                                    className="p-2 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-indigo-600"
                                    title="Copiar email"
                                >
                                    {isCopied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
