<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSupabaseClient, supabaseConfigurationError } from '../lib/supabase'

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const errorMessage = ref(
  supabaseConfigurationError ??
  (route.query.authError ? 'No pudimos verificar la sesión. Iniciá sesión nuevamente.' : ''),
)
const isSubmitting = ref(false)

async function signIn() {
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.value.trim(),
      password: password.value,
    })
    if (error) {
      errorMessage.value = 'No pudimos iniciar sesión. Revisá tus datos o consultá al administrador.'
      return
    }

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/mensajes'
    await router.replace(redirect.startsWith('/') ? redirect : '/mensajes')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No se pudo iniciar sesión.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="auth-card panel">
      <p class="panel-eyebrow">Acceso de operadores</p>
      <h1>Ingresar a robote.ar</h1>
      <p class="auth-intro">Administrá las conversaciones de tu espacio de trabajo.</p>
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <form class="auth-form" @submit.prevent="signIn">
        <label for="operator-email">Email</label>
        <input id="operator-email" v-model="email" type="email" autocomplete="username" required :disabled="!!supabaseConfigurationError">
        <label for="operator-password">Contraseña</label>
        <input id="operator-password" v-model="password" type="password" autocomplete="current-password" required :disabled="!!supabaseConfigurationError">
        <button class="button button-dark" type="submit" :disabled="isSubmitting || !!supabaseConfigurationError">
          {{ isSubmitting ? 'Ingresando…' : 'Ingresar' }}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      <p class="auth-note">Las cuentas de operador se habilitan desde Supabase.</p>
    </div>
  </section>
</template>
