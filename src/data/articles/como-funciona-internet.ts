import type { NewsArticle } from './types'

const article: NewsArticle = {
  slug: 'como-funciona-internet',
  category: 'Tecnología en simple',
  title: '¿Cómo funciona internet?',
  summary:
    'Un recorrido sencillo por las redes, los servidores y los protocolos que hacen posible enviar y recibir información.',
  body: [
    'Internet es una red de redes: conecta computadoras, teléfonos y servidores de todo el mundo para que puedan intercambiar información.',
    'Cuando abrís una página, tu dispositivo busca la dirección del servidor que la aloja. El DNS ayuda a encontrarla a partir del nombre del sitio. Después, la solicitud viaja por distintas redes hasta llegar al servidor, que devuelve los datos necesarios para mostrar la página.',
    'La información se divide en paquetes pequeños que pueden recorrer caminos diferentes. Los routers los encaminan y los protocolos establecen reglas comunes para que los dispositivos puedan comunicarse y reunir esos paquetes correctamente.',
    'Por eso internet no es un único lugar ni una sola computadora: es una infraestructura compartida que permite que muchos servicios se conecten entre sí.',
  ],
  date: '30 de noviembre de 2026',
  readTime: '3 min de lectura',
  author: 'Robote.ar',
  visual: 'visual-blue',
}

export default article
