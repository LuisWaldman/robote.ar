import type { NewsArticle } from './types'

const article: NewsArticle = {
  slug: 'como-funciona-la-ia',
  category: 'IA en simple',
  title: '¿Cómo funciona la IA?',
  summary:
    'Una explicación sencilla de cómo un sistema aprende patrones y genera respuestas a partir de ejemplos e instrucciones.',
  body: [
    'La inteligencia artificial reúne técnicas que permiten a las computadoras realizar tareas que suelen requerir capacidades humanas, como reconocer imágenes, encontrar patrones o generar texto.',
    'Los modelos de lenguaje se entrenan con grandes colecciones de ejemplos para aprender relaciones entre palabras. Cuando reciben una consulta, producen una respuesta probable según esos patrones y el contexto disponible.',
    'No consultan automáticamente todas las fuentes ni comprenden el mundo como una persona. Por eso es importante revisar información, cuidar los datos y decidir cuándo hace falta la intervención de alguien del equipo.',
  ],
  date: '17 de octubre de 2026',
  readTime: '4 min de lectura',
  author: 'Modelo: Copilot',
  visual: 'visual-blue',
  image:
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80',
}

export default article
