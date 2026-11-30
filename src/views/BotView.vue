<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const draft = ref('')
const lastQuestion = ref('')
const isContact = computed(() => route.params.slug === 'contacto')

const bot = computed(() => {
  if (isContact.value) {
    return {
      name: 'Robote.ar',
      role: 'Asistente comercial',
      initials: 'R',
      color: 'orange',
      description: 'Te cuento cómo podemos ayudar a tu negocio.',
      greeting: '¡Hola! Soy el asistente de robote.ar. ¿Qué te gustaría resolver en tu PyME?',
      metricOne: 'Consultas recibidas',
      metricTwo: 'Próximo paso',
    }
  }
  if (route.params.slug === 'ines-la-analista') {
    return {
      name: 'Inés',
      role: 'Analista de ventas',
      initials: 'I',
      color: 'green',
      description: 'Una mirada clara para entender tus ventas.',
      greeting: '¡Hola! Soy Inés. Puedo ayudarte a explorar los números de tu negocio.',
      metricOne: 'Ventas del mes',
      metricTwo: 'Producto destacado',
    }
  }
  if (route.params.slug === 'charly-el-cobrador') {
    return {
      name: 'Charly',
      role: 'Asistente de cobranzas',
      initials: 'C',
      color: 'purple',
      description: 'Seguimientos claros, relaciones cuidadas.',
      greeting: '¡Buenas! Soy Charly. Puedo ayudarte a ordenar tus seguimientos de cobro.',
      metricOne: 'Pendiente de cobro',
      metricTwo: 'Próximo vencimiento',
    }
  }
  return null
})

const response = ref('')

watch(
  () => bot.value,
  (currentBot) => {
    draft.value = ''
    lastQuestion.value = ''
    response.value = currentBot?.greeting ?? ''
  },
  { immediate: true },
)

function sendMessage() {
  const message = draft.value.trim()
  if (!message || !bot.value) return

  lastQuestion.value = message
  const normalized = message.toLocaleLowerCase('es-AR')
  if (isContact.value) {
    response.value =
      '¡Claro! En robote.ar diseñamos bots a medida para tareas de atención, ventas y gestión. Contame un poco de tu negocio y te orientamos con un primer paso.'
  } else if (normalized.includes('venc') || normalized.includes('cobro') || normalized.includes('pago')) {
    response.value =
      'Tenés 3 seguimientos para revisar esta semana. Podés ver los vencimientos y próximos pasos en el panel de control.'
  } else if (normalized.includes('venta') || normalized.includes('producto')) {
    response.value =
      'Las consultas vienen creciendo esta semana. Mirá el resumen del panel para conocer los productos con más movimiento.'
  } else {
    response.value =
      'Anotado. Esta demo usa respuestas de ejemplo; cuando el bot esté conectado a tus datos, va a poder darte una respuesta más precisa.'
  }
  draft.value = ''
}
</script>

<template>
  <div v-if="bot" class="bot-page">
    <div class="bot-breadcrumb">
      <RouterLink to="/">Inicio</RouterLink><span>/</span>
      <span>{{ isContact ? 'Contacto' : 'Mis bots' }}</span><span>/</span>
      <strong>{{ bot.name }}</strong>
    </div>

    <section class="bot-heading">
      <div class="bot-avatar" :class="`avatar-${bot.color}`">{{ bot.initials }}</div>
      <div class="bot-title">
        <div class="bot-kicker"><span class="online-dot"></span> DEMO INTERACTIVA <span class="bot-kicker-divider">·</span> {{ bot.role }}</div>
        <h1>{{ isContact ? 'Conversemos.' : `Hola, soy ${bot.name}.` }}</h1>
        <p>{{ bot.description }}</p>
      </div>
      <RouterLink v-if="!isContact" class="button button-outline bot-cta" to="/bot/contacto">
        Quiero un bot así <span aria-hidden="true">↗</span>
      </RouterLink>
    </section>

    <section class="bot-workspace" :class="{ 'contact-workspace': isContact }">
      <div class="chat-panel panel">
        <div class="panel-topline">
          <div>
            <p class="panel-eyebrow">Conversación</p>
            <h2>Hablá con {{ bot.name }}</h2>
          </div>
          <span class="demo-label">SIMULACIÓN</span>
        </div>

        <div class="conversation">
          <div class="message bot-message">
            <div class="message-avatar" :class="`avatar-${bot.color}`">{{ bot.initials }}</div>
            <div class="message-content">
              <span class="message-author">{{ bot.name }} <small>ahora</small></span>
              <p>{{ bot.greeting }}</p>
            </div>
          </div>
          <div v-if="lastQuestion" class="message user-message">
            <div class="message-content">
              <span class="message-author">Vos <small>ahora</small></span>
              <p>{{ lastQuestion }}</p>
            </div>
            <div class="message-avatar avatar-user">L</div>
          </div>
          <div v-if="lastQuestion" class="message bot-message response-message">
            <div class="message-avatar" :class="`avatar-${bot.color}`">{{ bot.initials }}</div>
            <div class="message-content">
              <span class="message-author">{{ bot.name }} <small>ahora</small></span>
              <p>{{ response }}</p>
            </div>
          </div>
        </div>

        <div class="suggestions">
          <span>Probá preguntar:</span>
          <button type="button" @click="draft = isContact ? '¿Cómo puede ayudar a mi negocio?' : '¿Qué pagos vencen esta semana?'">
            {{ isContact ? '¿Cómo puede ayudar a mi negocio?' : '¿Qué pagos vencen esta semana?' }}
          </button>
        </div>
        <form class="chat-form" @submit.prevent="sendMessage">
          <label class="sr-only" for="chat-message">Escribí tu mensaje</label>
          <input
            id="chat-message"
            v-model="draft"
            type="text"
            :placeholder="`Escribile a ${bot.name}...`"
            autocomplete="off"
          />
          <button type="submit" class="send-button" aria-label="Enviar mensaje" :disabled="!draft.trim()">↑</button>
        </form>
        <p class="demo-disclaimer">Demo de producto · Las respuestas son ejemplos ilustrativos.</p>
      </div>

      <div class="response-panel panel">
        <div class="panel-topline">
          <div>
            <p class="panel-eyebrow">En pocas palabras</p>
            <h2>Resumen de situación</h2>
          </div>
          <span class="response-icon">✳</span>
        </div>
        <p class="response-text">{{ response }}</p>
        <div v-if="lastQuestion" class="response-context">
          <span>CONSULTA</span>
          <p>“{{ lastQuestion }}”</p>
        </div>
        <div class="response-footer"><span class="tiny-spark">✳</span> Actualizado recién <span class="response-live"></span></div>
      </div>

      <div class="dashboard-panel panel">
        <div class="panel-topline dashboard-heading">
          <div>
            <p class="panel-eyebrow">Vista de negocio</p>
            <h2>Tu panel de control</h2>
          </div>
          <button type="button" class="period-button">Esta semana <span>⌄</span></button>
        </div>
        <div class="dashboard-stats">
          <div class="stat-card">
            <span>{{ bot.metricOne }}</span>
            <strong>{{ isContact ? '08' : '24' }}</strong>
            <small class="stat-positive">↗ {{ isContact ? '+2' : '+12%' }} vs. semana anterior</small>
          </div>
          <div class="stat-card">
            <span>{{ bot.metricTwo }}</span>
            <strong class="stat-word">{{ isContact ? 'Conocernos' : 'Hoy · 15:30' }}</strong>
            <small>{{ isContact ? 'charlemos sobre tu idea' : '3 tareas para revisar' }}</small>
          </div>
        </div>
        <div class="activity-chart">
          <div class="chart-heading"><strong>Actividad reciente</strong><span>Últimos 7 días</span></div>
          <div class="chart-bars" aria-label="Gráfico de actividad de los últimos siete días">
            <div v-for="(height, index) in [36, 54, 43, 76, 60, 88, 67]" :key="index" class="bar-column">
              <span class="bar" :class="{ 'bar-highlight': index === 5 }" :style="{ height: `${height}%` }"></span>
              <small>{{ ['L', 'M', 'X', 'J', 'V', 'S', 'D'][index] }}</small>
            </div>
          </div>
        </div>
        <div class="table-heading"><strong>Para tener en cuenta</strong><span>Ver todo ↗</span></div>
        <div class="dashboard-table">
          <div class="table-row table-header"><span>Actividad</span><span>Estado</span><span>Fecha</span></div>
          <div class="table-row"><span><i class="table-dot dot-orange"></i>{{ isContact ? 'Consulta nueva' : 'Seguimiento · Cliente A' }}</span><span class="status-pill status-pending">Pendiente</span><span>Hoy</span></div>
          <div class="table-row"><span><i class="table-dot dot-green"></i>{{ isContact ? 'Demo coordinada' : 'Recordatorio · Cliente B' }}</span><span class="status-pill status-done">Listo</span><span>Ayer</span></div>
          <div class="table-row"><span><i class="table-dot dot-purple"></i>{{ isContact ? 'Mensaje respondido' : 'Pago registrado · Cliente C' }}</span><span class="status-pill status-progress">En curso</span><span>25 nov.</span></div>
        </div>
        <p class="dashboard-note">Datos ficticios para mostrar una posible experiencia.</p>
      </div>
    </section>
    <RouterLink v-if="isContact" class="contact-footnote" to="/#news-heading">Conocé las últimas novedades <span aria-hidden="true">↗</span></RouterLink>
  </div>

  <section v-else class="not-found">
    <p class="eyebrow">Asistente no encontrado</p>
    <h1>Ese bot todavía no existe.</h1>
    <RouterLink class="button button-dark" to="/">Volver al inicio <span aria-hidden="true">→</span></RouterLink>
  </section>
</template>
