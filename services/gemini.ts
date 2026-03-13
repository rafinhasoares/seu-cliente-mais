import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeSiteContent = async (urls: string[], mainUrl: string, apiKey: string): Promise<AnalysisResult> => {
    const ai = new GoogleGenAI({ apiKey });

    // Check if we have limited data (crawler failed), so we can instruct Gemini to use Search
    const useSearchFallback = urls.length <= 1;

    const prompt = `
    Atue como um estrategista de Marketing de Conteúdo e SEO sênior. 
    O site principal alvo da análise é: ${mainUrl}
    
    ${useSearchFallback
            ? "AVISO: Não foi possível obter o sitemap completo. Utilize a ferramenta Google Search para pesquisar sobre a empresa, seus conteúdos recentes e sua reputação online para compor a análise."
            : "Abaixo está uma lista de URLs encontradas no site deste potencial cliente."
        }
    
    Sua tarefa é:
    1. **Identificar o Nome da Empresa**: Olhe para o domínio e o conteúdo. Se o domínio for "advalturismo.com.br", o nome é "Adval Turismo".
    2. **Confirmar a URL Principal**: Retorne a URL limpa do site.
    3. Analisar os slugs das URLs (ou pesquisar sobre a empresa) para entender o nicho, o produto/serviço e o público-alvo.
    4. Identificar GAPS de conteúdo (assuntos relevantes para o nicho que não estão na lista).
    5. Identificar oportunidades de melhoria (ex: temas que podem ser expandidos, guias definitivos, etc).
    6. Identificar oportunidades de 'REPURPOSING_CONTENT' (reaproveitamento): transformar artigos existentes em outros formatos.
    7. Sugerir 'SUGGESTED_FEATURE': ideias de ferramentas interativas simples.
    8. Gerar ideias de pitch (proposta) para um redator freelancer.

    IMPORTANTE:
    - Se a oportunidade for do tipo 'CONTENT_IMPROVEMENT', 'SEO_GAP', 'COPY_OPTIMIZATION' ou 'REPURPOSING_CONTENT' referindo-se a uma página específica, você DEVE incluir a URL exata da lista no campo 'original_url'.
    - Se for um tema novo ('NEW_TOPIC') ou feature ('SUGGESTED_FEATURE'), deixe 'original_url' em branco.

    Lista de URLs Disponíveis:
    ${urls.join('\n')}

    FORMATO DE RESPOSTA OBRIGATÓRIO:
    Você deve retornar APENAS um JSON válido, sem blocos de código markdown (\`\`\`json).
    O JSON deve seguir exatamente esta estrutura:
    {
        "company_name": "Nome da Empresa",
        "main_url": "https://...",
        "niche": "Descrição do nicho",
        "target_audience": "Descrição do público alvo",
        "audit_summary": "Resumo da auditoria...",
        "opportunities": [
            {
                "title": "Título da oportunidade",
                "type": "NEW_TOPIC" | "CONTENT_IMPROVEMENT" | "SEO_GAP" | "COPY_OPTIMIZATION" | "SUGGESTED_FEATURE" | "REPURPOSING_CONTENT",
                "relevance_score": 9,
                "reasoning": "Explicação...",
                "email_subject": "Assunto do email...",
                "email_body": "Corpo do email...",
                "original_url": "https://..." (ou null)
            }
        ]
    }
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }], // Enable Search Grounding
        }
    });

    if (!response.text) {
        throw new Error("No response from AI");
    }

    // Manual JSON Parsing to handle potential markdown blocks
    let jsonString = response.text.trim();
    if (jsonString.startsWith('\`\`\`json')) {
        jsonString = jsonString.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '');
    } else if (jsonString.startsWith('\`\`\`')) {
        jsonString = jsonString.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '');
    }

    try {
        return JSON.parse(jsonString) as AnalysisResult;
    } catch (e) {
        console.error("Failed to parse JSON response:", jsonString);
        throw new Error("Erro ao processar a resposta da IA. Tente novamente.");
    }
};
