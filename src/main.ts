import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router'

const redirect = new URLSearchParams(window.location.search).get('redirect')
if (redirect?.startsWith('/') && !redirect.startsWith('//')) {
  window.history.replaceState(null, '', redirect)
}

createApp(App).use(router).mount('#app')
