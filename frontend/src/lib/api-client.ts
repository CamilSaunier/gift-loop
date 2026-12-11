// Le "facteur" de l'application : le SEUL endroit qui appelle fetch.
// Il ne connaît aucune règle métier (login, événements...), seulement :
//   - envoyer une requête à l'API ;
//   - transformer une réponse en erreur quand elle n'est pas OK ;
//   - renouveler la session (refresh) quand l'access token a expiré.

// ---------------------------------------------------------------------------
// 1. L'erreur renvoyée quand l'API répond autre chose qu'un succès
// ---------------------------------------------------------------------------

// fetch ne lève PAS d'erreur sur un 401 ou un 500 (seulement si le réseau est coupé).
// On crée donc notre propre erreur, qui garde le status HTTP pour que l'appelant
// puisse réagir (ex : 409 = "email déjà utilisé").
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// ---------------------------------------------------------------------------
// 2. Les options d'une requête
// ---------------------------------------------------------------------------

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod // GET par défaut
  body?: unknown // n'importe quel objet, il sera converti en JSON
}

// ---------------------------------------------------------------------------
// 3. Envoyer une requête (sans aucune logique de refresh)
// ---------------------------------------------------------------------------

async function sendRequest(path: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined

  return fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    // On ne précise le format que s'il y a un body à envoyer
    headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    // Pas besoin de "credentials: 'include'" : grâce au proxy de Vite,
    // l'API est sur la même origine, le navigateur envoie les cookies tout seul.
  })
}

// ---------------------------------------------------------------------------
// 4. Le refresh : un seul à la fois
// ---------------------------------------------------------------------------

// Le refresh en cours, s'il y en a un. null = aucun refresh en cours.
// Plusieurs requêtes peuvent attendre (await) cette même Promise.
let refreshInProgress: Promise<boolean> | null = null

// Demande au backend de nouveaux tokens (il lit le cookie refresh_token).
// Renvoie true si ça a marché, false sinon (session vraiment terminée).
async function callRefreshEndpoint(): Promise<boolean> {
  const response = await fetch('/api/auth/refresh', { method: 'POST' })
  return response.ok
}

function refreshSession(): Promise<boolean> {
  // Personne n'a encore lancé de refresh : on le lance et on le mémorise
  if (refreshInProgress === null) {
    refreshInProgress = callRefreshEndpoint().finally(() => {
      // Terminé (réussi ou non) : le prochain 401 pourra relancer un refresh
      refreshInProgress = null
    })
  }

  // Dans tous les cas, on renvoie LE refresh en cours
  return refreshInProgress
}

// Sur ces routes, un 401 ne veut PAS dire "token expiré" :
//   - login : mauvais mot de passe ;
//   - refresh : la session est vraiment finie (sinon boucle infinie) ;
//   - register / logout : on n'est pas censé être connecté.
const ROUTES_WITHOUT_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

// ---------------------------------------------------------------------------
// 5. Lire le message d'erreur renvoyé par NestJS
// ---------------------------------------------------------------------------

// NestJS renvoie ses erreurs sous la forme :
//   { "statusCode": 401, "message": "Invalid credentials" }
// ou, pour les erreurs de validation (DTO), avec un tableau :
//   { "statusCode": 400, "message": ["email must be an email", "..."] }
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json()

    if (Array.isArray(data.message)) {
      return data.message.join('\n')
    }
    if (typeof data.message === 'string') {
      return data.message
    }
  } catch {
    // La réponse n'était pas du JSON : on se rabat sur le message par défaut
  }

  return `Request failed with status ${response.status}`
}

// ---------------------------------------------------------------------------
// 6. La fonction utilisée par le reste de l'application
// ---------------------------------------------------------------------------

// Exemple : const user = await apiRequest<User>('/auth/me')
// <T> = le type des données attendues en réponse (choisi par l'appelant)
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await sendRequest(path, options)

  // Access token expiré ? On renouvelle la session puis on réessaie UNE fois.
  const canRefresh = !ROUTES_WITHOUT_REFRESH.includes(path)

  if (response.status === 401 && canRefresh) {
    const refreshed = await refreshSession()

    if (refreshed) {
      response = await sendRequest(path, options)
    }
  }

  // Toujours pas OK (ou refresh impossible) : on lève une erreur
  if (!response.ok) {
    const message = await readErrorMessage(response)
    throw new ApiError(response.status, message)
  }

  // 204 No Content (ex : logout) : il n'y a pas de body à lire
  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
