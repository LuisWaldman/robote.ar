<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  messagingRequest,
  type GuestSession,
  type Message,
  watchMessagingEvents,
} from '../lib/messaging'

const route = useRoute()
const draft = ref('')
const messages = ref<Message[]>([])
const guestSession = ref<GuestSession | null>(null)
const errorMessage = ref('')
const isLoading = ref(true)
const isSending = ref(false)
const sessionExpired = ref(false)
let streamController: AbortController | null = null
let generation = 0

const bot = computed(() => {
  const slug = String(route.params.slug ?? '')
  if (slug === 'ines-la-analista') return { name: 'Inés', role: 'Analista de ventas', initials: 'I' }
  if (slug === 'charly-el-cobrador') return { name: 'Charly', role: 'Asistente de cobranzas', initials: 'C' }
  if (slug === 'contacto') return { name: 'robote.ar', role: 'Equipo de atención', initials: 'R' }
  return null
})

function storageKey(): string {
  return `robote-ar-chat-v2:${String(route.params.slug ?? 'contacto')}`
}

function readGuestSession(): GuestSession | null {
  const saved = sessionStorage.getItem(storageKey())
  if (!saved) return null

  try {
    const parsed = JSON.parse(saved) as GuestSession
    if (
      typeof parsed.conversationId === 'string' &&
      typeof parsed.guestToken === 'string' &&
      typeof parsed.expiresAt === 'string'
    ) {
      return parsed
    }
  } catch {
    sessionStorage.removeItem(storageKey())
  }
  return null
}

function stopEventStream() {
  streamController?.abort()
  streamController = null
}

async function loadMessages(session: GuestSession, currentGeneration: number) {
  const result = await messagingRequest<{ messages: Message[] }>(
    `/api/guest/conversations/${encodeURIComponent(session.conversationId)}/messages`,
    { guestToken: session.guestToken },
  )
  if (generation === currentGeneration) messages.value = result.messages
}

function startEventStream(session: GuestSession, currentGeneration: number) {
  stopEventStream()
  streamController = new AbortController()
  void watchMessagingEvents(
    { guestToken: session.guestToken, conversationId: session.conversationId },
    () => {
      void loadMessages(session, currentGeneration).catch((error: unknown) => {
        if (generation === currentGeneration) {
          errorMessage.value = error instanceof Error ? error.message : 'No se pudieron actualizar los mensajes.'
        }
      })
    },
    (message) => { errorMessage.value = message },
    streamController.signal,
  )
}

async function startConversation(currentGeneration = generation) {
  errorMessage.value = ''
  sessionExpired.value = false
  isLoading.value = true
  try {
    const result = await messagingRequest<GuestSession>('/api/guest/sessions', {
      method: 'POST',
      body: {
        ...(route.params.slug === 'charly-el-cobrador'
          ? { bot_profile_id: 'charly-el-cobrador' }
          : {}),
      },
    })
    if (generation !== currentGeneration) return

    guestSession.value = result
    sessionStorage.setItem(storageKey(), JSON.stringify(result))
    messages.value = []
    startEventStream(result, currentGeneration)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo iniciar la conversación.'
  } finally {
    if (generation === currentGeneration) isLoading.value = false
  }
}

async function initializeConversation() {
  const currentGeneration = ++generation
  stopEventStream()
  guestSession.value = null
  messages.value = []
  draft.value = ''
  errorMessage.value = ''
  sessionExpired.value = false
  isLoading.value = true

  if (!bot.value) {
    isLoading.value = false
    return
  }

  const saved = readGuestSession()
  if (saved && Date.parse(saved.expiresAt) > Date.now()) {
    guestSession.value = saved
    try {
      await loadMessages(saved, currentGeneration)
      startEventStream(saved, currentGeneration)
    } catch (error) {
      if (generation === currentGeneration) {
        errorMessage.value = error instanceof Error ? error.message : 'No se pudo abrir la conversación.'
        sessionExpired.value = error instanceof Error && error.message.toLocaleLowerCase('es-AR').includes('expiró')
      }
    } finally {
      if (generation === currentGeneration) isLoading.value = false
    }
    return
  }

  if (saved) {
    sessionExpired.value = true
    isLoading.value = false
    return
  }

  await startConversation(currentGeneration)
}

async function sendMessage() {
  const session = guestSession.value
  const body = draft.value.trim()
  if (!session || !body || isSending.value) return

  isSending.value = true
  errorMessage.value = ''
  try {
    await messagingRequest(
      `/api/guest/conversations/${encodeURIComponent(session.conversationId)}/messages`,
      { method: 'POST', guestToken: session.guestToken, body: { body } },
    )
    draft.value = ''
    await loadMessages(session, generation)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo enviar el mensaje.'
  } finally {
    isSending.value = false
  }
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

watch(() => route.params.slug, initializeConversation, { immediate: true })
onBeforeUnmount(stopEventStream)
</script>

<template>
  <div v-if="bot" class="bot-page">
    <div class="bot-breadcrumb">
      <RouterLink to="/">Inicio</RouterLink><span>/</span>
      <span>Mensajería</span><span>/</span>
      <strong>{{ bot.name }}</strong>
    </div>

    <section class="live-chat panel">
      <header class="live-chat-heading">
        <div class="message-avatar avatar-orange">{{ bot.initials }}</div>
        <div>
          <p class="panel-eyebrow">{{ bot.role }}</p>
          <h1>Conversá con {{ bot.name }}</h1>
        </div>
        <RouterLink class="text-button" to="/login">Acceso del equipo</RouterLink>
      </header>

      <div class="conversation live-conversation" aria-live="polite">
        <div v-if="!messages.length" class="message bot-message">
          <div class="message-avatar avatar-orange">{{ bot.initials }}</div>
          <div class="message-content">
            <span class="message-author">{{ bot.name }} <small>equipo web</small></span>
            <p>
              {{ bot.name === 'Charly'
                ? 'Puedo orientarte de forma general sobre cobranzas. Consultas sobre saldos, pagos o vencimientos las revisa una persona.'
                : '¡Hola! Dejanos tu mensaje y el equipo podrá responder desde su panel.' }}
            </p>
          </div>
        </div>
        <div
          v-for="message in messages"
          :key="message.id"
          class="message"
          :class="message.sender_type === 'visitor' ? 'user-message' : 'bot-message'"
        >
          <div v-if="message.sender_type !== 'visitor'" class="message-avatar avatar-orange">{{ message.sender_type === 'bot' ? '✳' : 'R' }}</div>
          <div class="message-content">
            <span class="message-author">{{ message.sender_name }} <small>{{ formatTime(message.created_at) }}</small></span>
            <p>{{ message.body }}</p>
          </div>
          <div v-if="message.sender_type === 'visitor'" class="message-avatar avatar-user">V</div>
        </div>
        <p v-if="isLoading" class="inbox-empty">Conectando con el servidor de mensajes…</p>
      </div>

      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <div v-if="sessionExpired" class="expired-session">
        <p>Esta sesión temporal terminó. Podés abrir una conversación nueva.</p>
        <button class="button button-dark" type="button" @click="startConversation()">Iniciar otra conversación</button>
      </div>
      <form v-else-if="guestSession" class="chat-form" @submit.prevent="sendMessage">
        <label class="sr-only" for="chat-message">Escribí tu mensaje</label>
        <textarea
          id="chat-message"
          v-model="draft"
          rows="3"
          maxlength="4000"
          placeholder="Escribí tu mensaje…"
          autocomplete="off"
          :disabled="isSending || isLoading"
          @keydown.enter.exact.prevent="sendMessage"
        ></textarea>
        <button type="submit" class="send-button" aria-label="Enviar mensaje" :disabled="!draft.trim() || isSending || isLoading">↑</button>
      </form>
      <p class="demo-disclaimer">Sesión temporal protegida · Las respuestas llegan desde el equipo o bots conectados al servidor.</p>
    </section>
  </div>
  <section v-else class="not-found">
    <p class="eyebrow">Asistente no encontrado</p>
    <h1>Ese bot todavía no existe.</h1>
    <RouterLink class="button button-dark" to="/">Volver al inicio <span aria-hidden="true">→</span></RouterLink>
  </section>
</template>
