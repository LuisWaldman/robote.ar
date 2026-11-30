import { createRouter, createWebHistory } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'
import ArticleView from './views/ArticleView.vue'
import BotView from './views/BotView.vue'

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
    { path: '/bot/contacto', name: 'contact', component: BotView },
    { path: '/bot/:slug', name: 'bot', component: BotView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
