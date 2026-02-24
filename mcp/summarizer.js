const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
const OLLAMA_MODEL = 'gemma3:4b';
const TEMPERATURE = 0.3;
const STREAM = false;

/**
 * Agent de résumé
 * @param {string} content - Le text de la page web
 * @param {number} max_length - la limite du résumé
 */
export async function runSummarizer(content, max_length = 150) {
    console.log(`[Agent - Summarize] 🤖 Demande de résumé à Ollama (${max_length} mots)...`);

    const prompt = `Tu es un assistant expert en synthère.
    Résume le texte suivant de manière claire et structurée en environ ${max_length} mots.

    TEXTE À RÉSUMER :
    ${content}
    `
    try {

        const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                prompt: prompt,
                stream: STREAM,
                options: {
                    temperature: TEMPERATURE
                }
            })
        });

        console.log(`[Agent - Summarize] 🤖 --> ✅`);
        const data = await response.json();
        return data.response.trim();


    } catch (error) {
        console.error("[Agent - Summarize] 🤖 --> ❌ : ", error.message);
        throw error;
    }
}