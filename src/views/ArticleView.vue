<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { articles } from '../data/news'

const route = useRoute()
const article = computed(() => articles.find((item) => item.slug === route.params.slug))
</script>

<template>
  <article v-if="article" class="article-page">
    <RouterLink class="back-link" to="/">← Volver a las noticias</RouterLink>
    <header class="article-header">
      <div class="story-meta">
        <span class="category-pill">{{ article.category }}</span>
        <span>{{ article.date }}</span>
        <span>{{ article.readTime }}</span>
      </div>
      <h1>{{ article.title }}</h1>
      <p class="article-summary">{{ article.summary }}</p>
      <p class="article-byline">{{ article.author }}</p>
    </header>
    <div class="story-visual article-visual" :class="article.visual" aria-hidden="true">
      <img v-if="article.image" class="story-photo" :src="article.image" alt="" fetchpriority="high" />
      <span class="visual-orbit orbit-one"></span>
      <span class="visual-orbit orbit-two"></span>
      <span class="visual-orbit orbit-three"></span>
      <span class="visual-caption">robote.ar <span>—</span> ideas para crecer</span>
    </div>
    <div class="article-body">
      <p v-for="paragraph in article.body" :key="paragraph">{{ paragraph }}</p>
      <aside v-if="article.source" class="article-note">
        <span class="note-mark">✳</span>
        <p>
          Fuente:
          <a :href="article.source.url" target="_blank" rel="noopener noreferrer">
            {{ article.source.title }}
          </a>
        </p>
      </aside>
      <aside v-else class="article-note">
        <span class="note-mark">✳</span>
        <p>Esta es una nota de demostración. Muy pronto vas a encontrar más ideas para tu negocio.</p>
      </aside>
    </div>
    <div class="article-bottom">
      <span>¿Querés conversar sobre tu negocio?</span>
      <RouterLink class="text-link" to="/bot/contacto">Hablá con nuestro bot <span aria-hidden="true">↗</span></RouterLink>
    </div>
  </article>

  <section v-else class="not-found">
    <p class="eyebrow">404 · Nota no encontrada</p>
    <h1>Esta historia todavía no está acá.</h1>
    <RouterLink class="button button-dark" to="/">Volver al inicio <span aria-hidden="true">→</span></RouterLink>
  </section>
</template>
