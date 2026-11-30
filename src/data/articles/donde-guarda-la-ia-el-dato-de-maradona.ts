import type { NewsArticle } from './types'

const article: NewsArticle = {
  slug: 'donde-guarda-la-ia-el-dato-de-maradona',
  category: 'IA y cultura',
  title: '¿Dónde guarda la IA el dato de que Maradona jugó en Argentinos Juniors?',
  summary:
    'Una pregunta curiosa para entender qué significa que un modelo “sepa” algo y por qué conviene pedirle fuentes.',
  body: [
    'No hay necesariamente una ficha donde cada respuesta esté guardada. Un modelo puede generar texto a partir de patrones aprendidos; si se conecta a documentos o buscadores, también puede consultar esas fuentes.',
    'La trayectoria de Diego Maradona en Argentinos Juniors está documentada en fuentes públicas. Un asistente bien diseñado debería poder explicar de dónde sale un dato o reconocer cuándo no logró verificarlo.',
    'La pregunta sirve para algo más que una curiosidad futbolera: antes de confiar en una respuesta, importa saber qué información consultó el sistema y cuáles son sus límites.',
  ],
  date: '12 de noviembre de 2026',
  readTime: '4 min de lectura',
  author: 'Modelo: Copilot',
  visual: 'visual-blue',
  image:
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
}

export default article
