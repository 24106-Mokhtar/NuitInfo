/**
 * CLIENT LLM (serveur uniquement)
 * API compatible OpenAI : POST {LLM_URL}/chat/completions.
 * La clé (LLM_API_KEY) est lue ici, côté serveur : elle n'est jamais envoyée au navigateur
 * (pas de préfixe NEXT_PUBLIC_, et ce module est marqué "server-only").
 */
import 'server-only'

export class LLMError extends Error {}

interface LLMConfig {
  url: string
  key: string
  model: string
}

export function llmConfig(): LLMConfig | null {
  const url = process.env.LLM_URL?.trim()
  const key = process.env.LLM_API_KEY?.trim()
  const model = process.env.LLM_MODEL?.trim()
  return url && key && model ? { url: url.replace(/\/+$/, ''), key, model } : null
}

/** Retire d'éventuelles balises ```json … ``` autour de la réponse. */
function extractJson(content: string): unknown {
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  try {
    return JSON.parse(cleaned)
  } catch {
    // Dernier recours : le premier objet {...} du texte
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (!match) throw new LLMError('Réponse du modèle illisible (JSON attendu).')
    try {
      return JSON.parse(match[0])
    } catch {
      throw new LLMError('Réponse du modèle illisible (JSON invalide).')
    }
  }
}

/**
 * Envoie un prompt système + utilisateur et renvoie le JSON produit par le modèle.
 * - température basse : réponses factuelles et stables ;
 * - mode JSON demandé ; si le serveur ne le gère pas (erreur 400), on réessaie sans ;
 * - délai maximal de 20 s.
 */
export async function completeJson(system: string, user: string): Promise<unknown> {
  const config = llmConfig()
  if (!config) throw new LLMError('IA non configurée.')

  const call = (jsonMode: boolean) =>
    fetch(`${config.url}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.key}` },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        max_tokens: 1400,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    })

  let response: Response
  try {
    response = await call(true)
    if (response.status === 400) response = await call(false)
  } catch (e) {
    throw new LLMError(e instanceof Error && e.name === 'TimeoutError' ? 'Le modèle a mis trop de temps à répondre.' : 'Service IA injoignable.')
  }
  if (!response.ok) throw new LLMError(`Le service IA a répondu ${response.status}.`)

  const data = (await response.json().catch(() => null)) as { choices?: { message?: { content?: unknown } }[] } | null
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new LLMError('Réponse vide du modèle.')
  return extractJson(content)
}
