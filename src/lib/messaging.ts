export type Message = {
  id: string
  conversation_id: string
  sender_type: 'visitor' | 'operator' | 'bot'
  sender_name: string
  body: string
  created_at: string
}

export type Conversation = {
  id: string
  visitor_name: string | null
  status: 'open' | 'closed'
  unread_count: number
  created_at: string
  last_message_at: string
}

export type InboxSummary = {
  openConversations: number
  unreadConversations: number
  recentActivity: Message[]
}

export type GuestSession = {
  conversationId: string
  guestToken: string
  expiresAt: string
}

type RequestOptions = {
  token?: string
  guestToken?: string
  conversationId?: string
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  signal?: AbortSignal
}

const apiBaseUrl = (import.meta.env.VITE_MESSAGING_API_URL || '').replace(/\/+$/, '')

function getApiUrl(path: string): string {
  if (!apiBaseUrl) {
    throw new Error('Configurá VITE_MESSAGING_API_URL para conectar con el servidor de mensajes.')
  }
  return `${apiBaseUrl}${path}`
}

export async function messagingRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers()
  if (options.token) headers.set('authorization', `Bearer ${options.token}`)
  if (options.guestToken) headers.set('x-guest-token', options.guestToken)
  if (options.conversationId) headers.set('x-conversation-id', options.conversationId)
  if (options.body !== undefined) headers.set('content-type', 'application/json')

  const response = await fetch(getApiUrl(path), {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  })

  let result: { error?: string } | undefined
  try {
    result = await response.json() as { error?: string }
  } catch {
    if (response.ok) throw new Error('El servidor devolvió una respuesta inválida.')
  }
  if (!response.ok) {
    throw new Error(result?.error || `Error del servidor (${response.status}).`)
  }
  if (!result) throw new Error('El servidor devolvió una respuesta vacía.')
  return result as T
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function waitBeforeReconnect(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timer)
      resolve()
      signal.removeEventListener('abort', finish)
    }
    const timer = window.setTimeout(finish, 2000)
    signal.addEventListener('abort', finish, { once: true })
  })
}

export async function watchMessagingEvents(
  options: Pick<RequestOptions, 'token' | 'guestToken' | 'conversationId'>,
  onUpdate: () => void,
  onError: (message: string) => void,
  signal: AbortSignal,
): Promise<void> {
  let streamUrl: string
  try {
    streamUrl = getApiUrl('/api/events')
  } catch (error) {
    onError(error instanceof Error ? error.message : 'No se pudo configurar la conexión en vivo.')
    return
  }

  while (!signal.aborted) {
    try {
      const headers = new Headers()
      if (options.token) headers.set('authorization', `Bearer ${options.token}`)
      if (options.guestToken) headers.set('x-guest-token', options.guestToken)
      if (options.conversationId) headers.set('x-conversation-id', options.conversationId)

      const response = await fetch(streamUrl, { headers, signal })
      if (!response.ok || !response.body) {
        const result = await response.json().catch(() => ({})) as { error?: string }
        const error = new Error(result.error || `No se pudo abrir la conexión en vivo (${response.status}).`)
        if (response.status >= 400 && response.status < 500) {
          onError(error.message)
          return
        }
        throw error
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (!signal.aborted) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split(/\r?\n\r?\n/)
        buffer = events.pop() ?? ''

        for (const eventText of events) {
          if (eventText.split(/\r?\n/).some((line) => line === 'event: conversation.updated')) {
            onUpdate()
          }
        }
      }
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return
      onError(error instanceof Error ? error.message : 'Se perdió la conexión en vivo; reintentando.')
    }

    await waitBeforeReconnect(signal)
  }
}
