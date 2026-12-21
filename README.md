# Señal/Ruido — Blog de un estudiante de Ingeniería Electrónica

Sitio web estático (HTML, CSS y JavaScript puro, sin frameworks ni build) que representa el blog
personal de **Mateo Rivas**, estudiante de Ingeniería Electrónica.

## Cómo abrirlo

Abre `index.html` en cualquier navegador (doble clic). No necesita servidor.
Si quieres servirlo en local:

```bash
cd blog-electronica
python3 -m http.server 8000
# luego abre http://localhost:8000
```

## Estructura

```
blog-electronica/
├── index.html      Portada: hero, sobre mí, blog con filtros, proyectos y contacto
├── articulo.html   Entrada de ejemplo completa (con índice, código y barra de lectura)
├── css/styles.css  Todos los estilos (temas claro/oscuro, responsive, animaciones)
├── js/main.js      Interactividad (tema, menú, filtros, buscador, formulario, artículo)
└── README.md
```

## Qué incluye

- **Diseño responsive** para móvil, tablet y escritorio.
- **Tema claro / oscuro** con botón en la cabecera; recuerda la preferencia en `localStorage`.
- **Hero** con osciloscopio animado hecho con SVG y CSS (sin imágenes externas).
- **Sobre mí** con formación, foco actual y caja de herramientas.
- **Blog** con 10 entradas de ejemplo, filtros por categoría y buscador en vivo.
- **Proyectos** (6 tarjetas con estado y etiquetas) y **contacto** con formulario de demostración.
- **Artículo** con índice lateral, barra de progreso de lectura, tabla, bloque de código y botón para copiar el enlace.
- Buenas prácticas: HTML semántico, estilos de foco visibles, `aria-*`, enlace «saltar al contenido»
  y respeto por `prefers-reduced-motion`.

## Qué personalizar

- **Nombre, bio y textos:** en `index.html` y `articulo.html`.
- **Entradas del blog:** cada tarjeta es un `<article class="post-card" data-post data-category="...">`.
  Categorías usadas: `mcu`, `pcb`, `analog`, `fpga`, `iot`, `taller`.
  Añade la clase de portada correspondiente (`cover-mcu`, `cover-pcb`, etc.).
  Las entradas enlazan a `articulo.html` como plantilla; cambia el `href` cuando crees más páginas.
- **Colores y tipografías:** variables CSS al inicio de `css/styles.css` (`:root` y `[data-theme="light"]`).
- **Datos de contacto:** correo y enlaces sociales son de ejemplo; los enlaces con `href="#"` están
  desactivados con JavaScript.
- **Formulario:** es una demostración sin backend; si quieres recibir mensajes reales, conecta
  `#contactForm` en `js/main.js` con Formspree, Getform o tu propio endpoint.

## Nota

El contenido (persona, proyectos, correo y perfiles) es ficticio y sirve como plantilla.
Las fuentes se cargan desde Google Fonts; sin conexión se usan fuentes del sistema.
