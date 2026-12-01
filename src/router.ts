import { createRouter, createWebHistory } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'
import ArticleView from './views/ArticleView.vue'
import BotView from './views/BotView.vue'
import InboxView from './views/InboxView.vue'
import LoginView from './views/LoginView.vue'
import { getSupabaseClient } from './lib/supabase'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, _from, savedPosition) => {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: HelloWorld },
    { path: '/noticias/:slug', name: 'article', component: ArticleView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/mensajes', name: 'inbox', component: InboxView, meta: { requiresAuth: true } },
    { path: '/bot/contacto', name: 'contact', component: BotView },
    { path: '/bot/:slug', name: 'bot', component: BotView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true

  try {
    const { data, error } = await getSupabaseClient().auth.getSession()
    if (!error && data.session) return true
  } catch {
    return { name: 'login', query: { redirect: to.fullPath, authError: 'verification' } }
  }
  return { name: 'login', query: { redirect: to.fullPath, authError: 'verification' } }
})
