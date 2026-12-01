<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

const route = useRoute()
const botsMenuOpen = ref(false)
const loginMenuOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    botsMenuOpen.value = false
    loginMenuOpen.value = false
  },
)
</script>

<template>
  <div class="site-shell">
    <header class="site-header">
      <div class="header-inner">
        <RouterLink class="brand" to="/" aria-label="robote.ar, inicio">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>robote<span class="brand-dot">.</span>ar</span>
        </RouterLink>

        <nav class="main-nav" aria-label="Navegación principal">
          <RouterLink to="/">Inicio</RouterLink>
          <RouterLink to="/bot/contacto">Contacto</RouterLink>
        </nav>

        <div class="header-actions">
          <div class="menu-wrap">
            <button
              class="header-menu-button bot-menu-button"
              type="button"
              :aria-expanded="botsMenuOpen"
              @click="botsMenuOpen = !botsMenuOpen; loginMenuOpen = false"
            >
              <span class="mini-bot-mark">✳</span>
              Mis bots
              <span class="chevron" aria-hidden="true">⌄</span>
            </button>
            <div v-if="botsMenuOpen" class="dropdown-menu bot-dropdown">
              <p class="dropdown-label">Explorá los asistentes</p>
              <RouterLink to="/bot/charly-el-cobrador">
                <span class="dropdown-icon icon-purple">C</span>
                <span><strong>Charly</strong><small>Asistente de cobranzas</small></span>
              </RouterLink>
              <RouterLink to="/bot/ines-la-analista">
                <span class="dropdown-icon icon-green">I</span>
                <span><strong>Inés</strong><small>Analista de ventas</small></span>
              </RouterLink>
              <RouterLink to="/bot/contacto">
                <span class="dropdown-icon icon-orange">R</span>
                <span><strong>Robote.ar</strong><small>Conocé el servicio</small></span>
              </RouterLink>
            </div>
          </div>

          <div class="menu-wrap">
            <button
              class="header-menu-button login-button"
              type="button"
              :aria-expanded="loginMenuOpen"
              @click="loginMenuOpen = !loginMenuOpen; botsMenuOpen = false"
            >
              <span class="user-avatar">L</span>
              Ingresar
              <span class="chevron" aria-hidden="true">⌄</span>
            </button>
            <div v-if="loginMenuOpen" class="dropdown-menu login-dropdown">
              <p class="dropdown-label">Mensajería segura</p>
              <RouterLink class="dropdown-cta dropdown-cta-link" to="/mensajes" @click="loginMenuOpen = false">
                Abrir panel
              </RouterLink>
              <RouterLink class="login-link" to="/login" @click="loginMenuOpen = false">
                Ingresar como operador
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main class="page-content">
      <RouterView />
    </main>

    <footer class="site-footer">
      <RouterLink class="footer-brand" to="/">robote.ar</RouterLink>
      <span>Hecho para las PyMEs argentinas.</span>
      <RouterLink to="/bot/contacto">Hablemos <span aria-hidden="true">↗</span></RouterLink>
    </footer>
  </div>
</template>
