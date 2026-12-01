<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  messagingRequest,
  type Conversation,
  type InboxSummary,
  type Message,
  watchMessagingEvents,
} from '../lib/messaging'
import { getSupabaseClient } from '../lib/supabase'

const router = useRouter()
const conversations = ref<Conversation[]>([])
const messages = ref<Message[]>([])
const summary = ref<InboxSummary>({
  openConversations: 0,
  unreadConversations: 0,
  recentActivity: [],
})
const selectedConversationId = ref('')
const draft = ref('')
const isLoading = ref(true)
const isSending = ref(false)
const errorMessage = ref('')
const eventController = new AbortController()

const selectedConversation = computed(
  () => conversations.value.find((conversation) => conversation.id === selectedConversationId.value) ?? null,
)

async function getAccessToken(): Promise<string> {
  const { data, error } = await getSupabaseClient().auth.getSession()
  if (error || !data.session) {
    await router.replace({ name: 'login', query: { redirect: '/mensajes' } })
    throw new Error('La sesión expiró. Volvé a ingresar.')
  }
  return data.session.access_token
}

async function loadSummaryAndConversations() {
  const token = await getAccessToken()
  const [nextSummary, nextConversations] = await Promise.all([
    messagingRequest<InboxSummary>('/api/operator/summary', { token }),
    messagingRequest<{ conversations: Conversation[] }>('/api/operator/conversations', { token }),
  ])
  summary.value = nextSummary
  conversations.value = nextConversations.conversations

  if (!selectedConversationId.value && conversations.value.length) {
    selectedConversationId.value = conversations.value[0].id
  } else if (
    selectedConversationId.value &&
    !conversations.value.some((conversation) => conversation.id === selectedConversationId.value)
  ) {
    selectedConversationId.value = conversations.value[0]?.id ?? ''
  }
}

async function loadSelectedMessages() {
  const conversationId = selectedConversationId.value
  if (!conversationId) {
    messages.value = []
    return
  }
  const token = await getAccessToken()
  const result = await messagingRequest<{ messages: Message[] }>(
    `/api/operator/conversations/${encodeURIComponent(conversationId)}/messages`,
    { token },
  )
  messages.value = result.messages
  await messagingRequest(
    `/api/operator/conversations/${encodeURIComponent(conversationId)}/read`,
    { method: 'PATCH', token },
  )
}

async function refreshInbox() {
  errorMessage.value = ''
  try {
    await loadSummaryAndConversations()
    const selected = conversations.value.find((conversation) => conversation.id === selectedConversationId.value)
    await loadSelectedMessages()
    if (selected?.unread_count) await loadSummaryAndConversations()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudieron cargar las conversaciones.'
  } finally {
    isLoading.value = false
  }
}

async function selectConversation(conversationId: string) {
  selectedConversationId.value = conversationId
  try {
    await loadSelectedMessages()
    await loadSummaryAndConversations()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo abrir la conversación.'
  }
}

async function sendReply() {
  const body = draft.value.trim()
  if (!body || !selectedConversationId.value || isSending.value) return

  isSending.value = true
  errorMessage.value = ''
  try {
    const token = await getAccessToken()
    await messagingRequest(
      `/api/operator/conversations/${encodeURIComponent(selectedConversationId.value)}/messages`,
      { method: 'POST', token, body: { body } },
    )
    draft.value = ''
    await refreshInbox()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo enviar el mensaje.'
  } finally {
    isSending.value = false
  }
}

async function signOut() {
  const { error } = await getSupabaseClient().auth.signOut()
  if (error) {
    errorMessage.value = 'No se pudo cerrar la sesión. Intentá nuevamente.'
    return
  }
  await router.replace({ name: 'login' })
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
}

function statusLabel(message: Message): string {
  return message.sender_type === 'visitor' ? 'Esperando respuesta' : 'Respondida'
}

onMounted(async () => {
  await refreshInbox()
  try {
    const token = await getAccessToken()
    void watchMessagingEvents(
      { token },
      () => { void refreshInbox() },
      (message) => { errorMessage.value = message },
      eventController.signal,
    )
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo iniciar la actualización en vivo.'
  }
})

onBeforeUnmount(() => eventController.abort())
</script>

<template>
  <section class="inbox-page">
    <div class="inbox-heading">
      <div>
        <p class="panel-eyebrow">Mensajería</p>
        <h1>robote.ar</h1>
        <p>Conversaciones web, respuestas del equipo y actividad reciente.</p>
      </div>
      <button class="text-button" type="button" @click="signOut">Cerrar sesión</button>
    </div>

    <p v-if="errorMessage" class="form-error inbox-error" role="alert">{{ errorMessage }}</p>

    <div class="inbox-stats">
      <article class="panel inbox-stat">
        <span>Conversaciones abiertas</span>
        <strong>{{ summary.openConversations }}</strong>
      </article>
      <article class="panel inbox-stat">
        <span>Con mensajes sin leer</span>
        <strong>{{ summary.unreadConversations }}</strong>
      </article>
      <article class="panel inbox-stat">
        <span>Actividad reciente</span>
        <strong>{{ summary.recentActivity.length }}</strong>
      </article>
    </div>

    <div class="inbox-layout">
      <aside class="panel conversation-list" aria-label="Conversaciones">
        <div class="inbox-section-heading">
          <h2>Conversaciones</h2>
          <span>{{ conversations.length }}</span>
        </div>
        <p v-if="isLoading" class="inbox-empty">Cargando mensajes…</p>
        <p v-else-if="!conversations.length" class="inbox-empty">Todavía no hay conversaciones.</p>
        <button
          v-for="conversation in conversations"
          :key="conversation.id"
          class="conversation-item"
          :class="{ 'conversation-item-active': selectedConversationId === conversation.id }"
          type="button"
          @click="selectConversation(conversation.id)"
        >
          <span class="conversation-item-main">
            <strong>{{ conversation.visitor_name || 'Visitante web' }}</strong>
            <small>{{ formatTime(conversation.last_message_at) }}</small>
          </span>
          <span v-if="conversation.unread_count" class="unread-badge" :aria-label="`${conversation.unread_count} mensajes sin leer`">
            {{ conversation.unread_count }}
          </span>
          <small class="conversation-status">{{ conversation.status === 'open' ? 'Abierta' : 'Cerrada' }}</small>
        </button>
      </aside>

      <section class="panel operator-chat" aria-label="Detalle de conversación">
        <div v-if="selectedConversation" class="operator-chat-content">
          <header class="operator-chat-heading">
            <div>
              <p class="panel-eyebrow">Conversación web</p>
              <h2>{{ selectedConversation.visitor_name || 'Visitante web' }}</h2>
            </div>
            <span class="status-pill status-progress">{{ selectedConversation.status === 'open' ? 'Abierta' : 'Cerrada' }}</span>
          </header>

          <div class="operator-messages" aria-live="polite">
            <article
              v-for="message in messages"
              :key="message.id"
              class="operator-message"
              :class="`operator-message-${message.sender_type}`"
            >
              <div class="operator-message-meta">
                <strong>{{ message.sender_name }}</strong>
                <time :datetime="message.created_at">{{ formatTime(message.created_at) }}</time>
              </div>
              <p>{{ message.body }}</p>
            </article>
            <p v-if="!messages.length" class="inbox-empty">Esta conversación todavía no tiene mensajes.</p>
          </div>

          <form class="operator-reply-form" @submit.prevent="sendReply">
            <label class="sr-only" for="operator-reply">Escribí una respuesta</label>
            <textarea
              id="operator-reply"
              v-model="draft"
              rows="2"
              maxlength="4000"
              placeholder="Escribí una respuesta…"
              :disabled="isSending || selectedConversation.status === 'closed'"
              @keydown.enter.exact.prevent="sendReply"
            ></textarea>
            <button type="submit" class="button button-dark" :disabled="isSending || !draft.trim() || selectedConversation.status === 'closed'">
              {{ isSending ? 'Enviando…' : 'Responder' }}
              <span aria-hidden="true">↑</span>
            </button>
          </form>
          <p class="operator-chat-note">Los bots conectados pueden responder mediante la API del servidor; este panel no genera respuestas de IA.</p>
        </div>
        <p v-else class="inbox-empty inbox-no-selection">Elegí una conversación para leer y responder.</p>
      </section>

      <aside class="panel recent-activity">
        <div class="inbox-section-heading">
          <h2>Actividad</h2>
          <span>En vivo</span>
        </div>
        <p v-if="!summary.recentActivity.length" class="inbox-empty">La actividad aparecerá cuando llegue un mensaje.</p>
        <article v-for="message in summary.recentActivity" :key="message.id" class="activity-item">
          <div>
            <strong>{{ message.sender_name }}</strong>
            <small>{{ statusLabel(message) }}</small>
          </div>
          <p>{{ message.body }}</p>
          <time :datetime="message.created_at">{{ formatTime(message.created_at) }}</time>
        </article>
      </aside>
    </div>
  </section>
</template>
