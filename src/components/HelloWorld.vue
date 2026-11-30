<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { articles } from '../data/news'

const [leadStory, secondaryLead] = articles
const photoStories = articles.slice(2, 5)
const textStories = articles.slice(5)
const visibleTextCount = ref(4)
const visibleBriefStories = computed(() => textStories.slice(0, visibleTextCount.value))
const hasMoreStories = computed(() => visibleTextCount.value < textStories.length)
const visibleStoryCount = computed(() =>
  Math.min(5 + visibleTextCount.value, articles.length).toString().padStart(2, '0'),
)
const totalStories = articles.length.toString().padStart(2, '0')

function showMoreStories() {
  visibleTextCount.value += 4
}
</script>

<template>
  <div class="home-page">
    <section class="news-section" aria-labelledby="news-heading">
      <header class="news-masthead">
        <div>
          <p class="eyebrow"><span class="eyebrow-dot"></span> Ideas, novedades y herramientas</p>
          <h1 id="news-heading">IA Argentina para las PyMEs</h1>
        </div>
        <p class="news-intro">Tecnología, cultura y nuevas ideas para las PyMEs argentinas.</p>
      </header>

      <div class="lead-stories">
        <article v-if="leadStory" class="featured-story">
          <RouterLink
            class="story-visual featured-visual"
            :class="leadStory.visual"
            :to="`/noticias/${leadStory.slug}`"
            :aria-label="`Leer: ${leadStory.title}`"
          >
            <img class="story-photo" :src="leadStory.image" alt="" fetchpriority="high" />
            <span class="visual-orbit orbit-one"></span>
            <span class="visual-orbit orbit-two"></span>
            <span class="visual-orbit orbit-three"></span>
            <span class="visual-caption">IA, con los pies en la tierra</span>
            <span class="visual-number">01</span>
          </RouterLink>
          <div class="featured-copy">
            <div class="story-meta">
              <span class="category-pill">{{ leadStory.category }}</span>
              <span>{{ leadStory.date }}</span>
            </div>
            <h2><RouterLink :to="`/noticias/${leadStory.slug}`">{{ leadStory.title }}</RouterLink></h2>
            <p class="story-summary">{{ leadStory.summary }}</p>
            <p class="story-byline">{{ leadStory.author }}</p>
            <RouterLink class="text-link" :to="`/noticias/${leadStory.slug}`">
              Leer la nota <span aria-hidden="true">↗</span>
            </RouterLink>
          </div>
        </article>

        <article v-if="secondaryLead" class="secondary-lead story-card">
          <RouterLink
            class="story-visual card-visual"
            :class="secondaryLead.visual"
            :to="`/noticias/${secondaryLead.slug}`"
            :aria-label="`Leer: ${secondaryLead.title}`"
          >
            <img class="story-photo" :src="secondaryLead.image" alt="" loading="lazy" />
            <span class="visual-number">02</span>
          </RouterLink>
          <div class="secondary-lead-copy">
            <div class="story-meta">
              <span class="category-pill">{{ secondaryLead.category }}</span>
              <span>{{ secondaryLead.date }}</span>
            </div>
            <h2><RouterLink :to="`/noticias/${secondaryLead.slug}`">{{ secondaryLead.title }}</RouterLink></h2>
            <p class="story-summary">{{ secondaryLead.summary }}</p>
            <p class="story-byline">{{ secondaryLead.author }}</p>
            <RouterLink class="text-link" :to="`/noticias/${secondaryLead.slug}`">
              Leer la nota <span aria-hidden="true">↗</span>
            </RouterLink>
          </div>
        </article>
      </div>

      <div class="photo-stories">
        <article v-for="(story, index) in photoStories" :key="story.slug" class="photo-story story-card">
          <RouterLink
            class="story-visual card-visual"
            :class="story.visual"
            :to="`/noticias/${story.slug}`"
            :aria-label="`Leer: ${story.title}`"
          >
            <img class="story-photo" :src="story.image" alt="" loading="lazy" />
            <span class="visual-number">0{{ index + 3 }}</span>
          </RouterLink>
          <div class="photo-story-copy">
            <div class="story-meta">
              <span class="category-pill">{{ story.category }}</span>
              <span>{{ story.date }}</span>
            </div>
            <h2><RouterLink :to="`/noticias/${story.slug}`">{{ story.title }}</RouterLink></h2>
            <p class="story-summary">{{ story.summary }}</p>
            <p class="story-byline">{{ story.author }}</p>
            <RouterLink class="text-link" :to="`/noticias/${story.slug}`">
              Leer la nota <span aria-hidden="true">↗</span>
            </RouterLink>
          </div>
        </article>
      </div>

      <section v-if="textStories.length" class="brief-news-section" aria-labelledby="brief-news-heading">
        <div class="brief-news-heading">
          <div>
            <p class="eyebrow">Otros textos</p>
            <h2 id="brief-news-heading">Más ideas para entender como funciona la IA</h2>
          </div>
          <span class="section-counter">{{ visibleStoryCount }} <span>/</span> {{ totalStories }}</span>
        </div>

        <div class="brief-news-grid">
          <article v-for="story in visibleBriefStories" :key="story.slug" class="brief-story">
            <div class="story-meta">
              <span class="category-pill">{{ story.category }}</span>
              <span>{{ story.date }}</span>
            </div>
            <h3><RouterLink :to="`/noticias/${story.slug}`">{{ story.title }}</RouterLink></h3>
            <p class="story-summary">{{ story.summary }}</p>
            <p class="story-byline">{{ story.author }}</p>
            <RouterLink class="text-link" :to="`/noticias/${story.slug}`">
              Leer la nota <span aria-hidden="true">↗</span>
            </RouterLink>
          </article>
        </div>

        <button
          v-if="hasMoreStories"
          class="more-stories-button"
          type="button"
          @click="showMoreStories"
        >
          Más notas <span aria-hidden="true">↓</span>
        </button>
      </section>
    </section>

    <section class="bots-callout">
      <div class="callout-decoration" aria-hidden="true">✳</div>
      <div>
        <p class="eyebrow">Un equipo que crece con vos</p>
        <h2>Conocé a tus próximos compañeros.</h2>
        <p>Probá nuestros asistentes de muestra y descubrí cómo podrían ayudarte.</p>
      </div>
      <RouterLink class="button button-light" to="/bot/charly-el-cobrador">
        Explorar los bots <span aria-hidden="true">→</span>
      </RouterLink>
    </section>
  </div>
</template>
